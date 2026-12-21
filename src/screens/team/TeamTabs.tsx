import { NavLink } from "react-router-dom";

/** Bascule de l'espace équipe : alertes de la veille ou investigations. */
export default function TeamTabs() {
  return (
    <nav aria-label="Espace équipe" className="segmented">
      <NavLink to="/equipe/alertes">Alertes</NavLink>
      <NavLink to="/equipe/investigations">Investigations</NavLink>
    </nav>
  );
}
