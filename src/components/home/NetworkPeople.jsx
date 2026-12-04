import { people } from "../../data/homeCatalog";
import { locationText } from "../../../shared/locations.js";
import MessageDraft from "../shared/MessageDraft";
import CardSlider from "../shared/CardSlider";
import HomePreview from "./HomePreview";
import PreviewCard from "./PreviewCard";
import styles from "./HomePreview.module.css";

export default function NetworkPeople() {
  return (
    <HomePreview sectionId="people" id="network-people-title" subtitle="Фахівці з різних міст"
      links={[["Усі фахівці", "/people"], ["Розмістити резюме", "/career?panel=resume"]]}>
      <CardSlider id="network-people-track" previousLabel="Попередній профіль" nextLabel="Наступний профіль" trackClassName={styles.track}>
        {people.map((person) => (
          <PreviewCard key={person.id} to={`/people/${person.id}`} title={person.name} image={person.image}
            meta={`${person.role} · ${locationText(person)}`} description={person.pitch} tags={person.skills.slice(0, 3)}
            action={<MessageDraft subject={person} />} />
        ))}
      </CardSlider>
    </HomePreview>
  );
}
