import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

async function installApis(server) {
  const [{ createPartnersApi }, { createAccountsApi }] = await Promise.all([
    import("./server/partners.js"),
    import("./server/accounts.js"),
  ]);
  for (const api of [createPartnersApi(), createAccountsApi()]) {
    server.middlewares.use(api.middleware);
    server.httpServer?.once("close", api.close);
  }
}

export default defineConfig({
  base: "/business-navigator/",

  plugins: [
    react(),
    {
      name: "business-navigator-apis",
      configureServer: installApis,
      configurePreviewServer: installApis,
    },
  ],
});
