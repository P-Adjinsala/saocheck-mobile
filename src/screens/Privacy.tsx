import { useState } from "react";
import { useLegalPage } from "@platform/content/public/legal";
import BlockView from "../components/BlockView";
import { ChevronDownIcon } from "../components/icons";
import { Header, Screen } from "../components/ui";

/* Ce que fait l'application elle-même, en plus de la politique du site. */
const APP_BLOCK = {
  title: "Dans l'application",
  paras: [
    "Le texte que vous vérifiez est comparé aux vérifications publiées sur votre téléphone : il n'est envoyé nulle part.",
    "Les métadonnées d'une image sont lues sur votre téléphone. Une image ne part vers un service de recherche inversée que si vous l'y déposez vous-même.",
    "Vos vérifications enregistrées, vos envois, vos résultats de quiz et vos préférences restent sur ce téléphone.",
    "Rien n'est transmis à SaoCheck sans action de votre part : un envoi à la rédaction ou un message de contact passe par les mêmes formulaires que le site.",
  ],
};

/** Politique de confidentialité : textes du site, précédés de ce que fait l'application. */
export default function Privacy() {
  const page = useLegalPage("privacy");
  const blocks = [APP_BLOCK, ...page.blocks];
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Screen tab="profil" label={page.title}>
      <Header title="Confidentialité" back="/profil" />
      <div className="flex flex-col gap-3.5 px-5 pt-3 pb-7">
        {page.intro?.map((para, index) => (
          <p key={index} className="text-sm leading-[21px] text-gray-600">
            {para}
          </p>
        ))}
        <div className="card overflow-hidden">
          {blocks.map((block, index) => (
            <div key={block.title} className={index ? "border-t border-[#F0F0F2]" : ""}>
              <button type="button" aria-expanded={open === index} onClick={() => setOpen(open === index ? null : index)} className="flex w-full items-center justify-between gap-3 border-0 bg-transparent px-4 py-3.5 text-left text-[13.5px] font-semibold">
                {block.title}
                <ChevronDownIcon size={18} className={`flex-none transition-transform ${open === index ? "rotate-180" : ""}`} />
              </button>
              {open === index && (
                <div className="anim-fade px-4 pb-4 [&_.rich]:text-[13.5px] [&_.rich]:leading-5">
                  <BlockView block={block} />
                </div>
              )}
            </div>
          ))}
        </div>
        <p className="px-1 text-xs text-muted">Texte repris de la politique de confidentialité du site, complété pour l'application.</p>
      </div>
    </Screen>
  );
}
