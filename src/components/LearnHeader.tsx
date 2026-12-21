import { NavLink } from "react-router-dom";
import { DarkHeader } from "./ui";

/** En-tête bleu nuit d'Apprendre, avec le sélecteur Cours · Attestations. */
export default function LearnHeader() {
  return (
    <DarkHeader title="Apprendre" subtitle="Éducation aux médias et à l'information" left={<span />} right={<span />}>
      <nav aria-label="Apprendre" className="segmented">
        <NavLink to="/apprendre" end>
          Cours
        </NavLink>
        <NavLink to="/attestations">Attestations</NavLink>
      </nav>
    </DarkHeader>
  );
}
