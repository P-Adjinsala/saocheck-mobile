import { Link } from "react-router-dom";
import { RowFactCard } from "../components/FactCheckCards";
import { useToast } from "../components/Toast";
import { BookmarkIcon } from "../components/icons";
import { EmptyState, Header, Screen } from "../components/ui";
import { useSaved } from "../lib/store";

/** Vérifications enregistrées sur ce téléphone, pour les relire ou les partager plus tard. */
export default function Saved() {
  const saved = useSaved();
  const toast = useToast();
  return (
    <Screen tab="profil" label="Enregistrées">
      <Header title="Enregistrées" back="/profil" />
      <div className="flex flex-col gap-3 px-5 pt-3 pb-7">
        {saved.items.length === 0 ? (
          <EmptyState title="Aucune vérification enregistrée" text="Touchez le signet d'une vérification pour la retrouver ici.">
            <Link to="/verifications" className="btn btn-dark h-11 text-sm">
              Voir les vérifications
            </Link>
          </EmptyState>
        ) : (
          <>
            <p className="text-[13.5px] text-muted">
              {saved.items.length} {saved.items.length > 1 ? "vérifications enregistrées" : "vérification enregistrée"}
            </p>
            {saved.items.map((item) => (
              <RowFactCard
                key={item.slug}
                item={item}
                action={
                  <button
                    type="button"
                    aria-label="Retirer des enregistrements"
                    onClick={() => {
                      saved.remove(item.slug);
                      toast("Retirée de vos enregistrements");
                    }}
                    className="tap flex h-10 w-10 flex-none items-center justify-center rounded-[14px] border-0 bg-brand-soft text-brand"
                  >
                    <BookmarkIcon size={18} filled />
                  </button>
                }
              />
            ))}
          </>
        )}
      </div>
    </Screen>
  );
}
