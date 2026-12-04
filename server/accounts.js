import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { promisify } from "node:util";

const deriveKey = promisify(scrypt);
const day = 86400;
const cookieName = "bn_resume_session";
const contacts = new Map([
  ["anna", "anna.koval@businessnavigator.example"],
  ["dmytro", "dmytro.melnyk@businessnavigator.example"],
  ["olena", "olena.savchuk@businessnavigator.example"],
  ["maksym", "maksym.rudenko@businessnavigator.example"],
]);

function reply(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(data));
}

async function readCredentials(req) {
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 4096) throw new Error("Invalid body");
  }
  const { email, password } = JSON.parse(body);
  const address = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (address.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)
    || typeof password !== "string" || password.length < 12 || password.length > 128) {
    throw new Error("Invalid credentials");
  }
  return { address, password };
}

export function createAccountsApi() {
  const path = resolve(process.env.BN_ACCOUNTS_DB ?? ".data/accounts.sqlite");
  mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(`
    CREATE TABLE IF NOT EXISTS accounts (
      email TEXT PRIMARY KEY, salt TEXT NOT NULL, password_hash TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY, expires INTEGER NOT NULL
    );
  `);
  const findAccount = db.prepare("SELECT salt, password_hash FROM accounts WHERE email = ?");
  const insertAccount = db.prepare("INSERT OR IGNORE INTO accounts VALUES (?, ?, ?)");
  const findSession = db.prepare("SELECT 1 FROM sessions WHERE token = ? AND expires > ?");
  const insertSession = db.prepare("INSERT INTO sessions VALUES (?, ?)");
  const deleteSession = db.prepare("DELETE FROM sessions WHERE token = ?");
  const expireSessions = db.prepare("DELETE FROM sessions WHERE expires <= ?");
  const attempts = new Map();
  const dummySalt = randomBytes(16).toString("hex");

  return {
    close: () => db.close(),
    async middleware(req, res, next) {
      const path = req.url.split("?")[0];
      if (!path.startsWith("/api/account/")) return next();

      const now = Math.floor(Date.now() / 1000);
      const token = req.headers.cookie?.match(/(?:^|;\s*)bn_resume_session=([a-f0-9]{64})(?:;|$)/)?.[1];
      const personId = path.match(/^\/api\/account\/contacts\/([a-z]+)$/)?.[1];
      if (personId && req.method === "GET") {
        if (!token || !findSession.get(token, now)) return reply(res, 401, {});
        const email = contacts.get(personId);
        return reply(res, email ? 200 : 404, email ? { email } : {});
      }

      const mode = path.slice("/api/account/".length);
      if (req.method !== "POST" || !["register", "login", "logout"].includes(mode)) return reply(res, 404, {});
      if (req.headers["content-type"]?.split(";")[0] !== "application/json") return reply(res, 415, {});
      const cookieOptions = `Path=/; HttpOnly; SameSite=Strict${req.socket.encrypted ? "; Secure" : ""}`;

      if (mode === "logout") {
        if (token) deleteSession.run(token);
        res.setHeader("Set-Cookie", `${cookieName}=; ${cookieOptions}; Max-Age=0`);
        return reply(res, 200, {});
      }
      for (const [address, attempt] of attempts) {
        if (attempt.expires <= now) attempts.delete(address);
      }
      const ip = req.socket.remoteAddress;
      const attempt = attempts.get(ip) ?? { count: 0, expires: now + 300 };
      if (attempt.count >= 10) return reply(res, 429, {});
      attempt.count++;
      attempts.set(ip, attempt);

      let credentials;
      try {
        credentials = await readCredentials(req);
      } catch {
        return reply(res, 400, {});
      }

      try {
        const { address, password } = credentials;
        if (mode === "register") {
          const salt = randomBytes(16).toString("hex");
          const hash = await deriveKey(password, salt, 64);
          if (!insertAccount.run(address, salt, hash.toString("hex")).changes) return reply(res, 409, {});
        } else {
          const account = findAccount.get(address);
          const hash = await deriveKey(password, account?.salt ?? dummySalt, 64);
          if (!account || !timingSafeEqual(hash, Buffer.from(account.password_hash, "hex"))) return reply(res, 401, {});
        }
        expireSessions.run(now);
        if (token) deleteSession.run(token);
        const session = randomBytes(32).toString("hex");
        insertSession.run(session, now + day * 7);
        res.setHeader("Set-Cookie", `${cookieName}=${session}; ${cookieOptions}; Max-Age=${day * 7}`);
        return reply(res, 200, {});
      } catch {
        return reply(res, 500, {});
      }
    },
  };
}
