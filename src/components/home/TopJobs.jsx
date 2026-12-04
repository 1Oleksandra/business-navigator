import { jobs } from "../../data/jobs";
import { locationText } from "../../../shared/locations.js";
import { workFormats } from "../../../shared/partners.js";
import HomePreview from "./HomePreview";
import PreviewCard from "./PreviewCard";
import styles from "./HomePreview.module.css";

export default function TopJobs() {
  const newest = [...jobs].sort((first, second) => second.postedAt.localeCompare(first.postedAt));
  return (
    <HomePreview sectionId="career" id="top-jobs-title" subtitle="Вакансії для вашого наступного кроку"
      links={[["Усі вакансії", "/career?type=vacancy"], ["Розмістити резюме", "/career?panel=resume"]]}>
      <div className={styles.grid}>
        {newest.slice(0, 4).map((job) => (
          <PreviewCard key={job.id} to={`/career/${job.id}`} title={job.title} mark={job.company.slice(0, 2).toUpperCase()}
            meta={[job.company, locationText(job), workFormats[job.format]].filter(Boolean).join(" · ")}
            description={job.description} tags={job.tags} />
        ))}
      </div>
    </HomePreview>
  );
}
