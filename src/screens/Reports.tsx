import { Link } from "react-router-dom";
import { CheckIcon } from "../components/icons";
import { EmptyState, Header, Screen } from "../components/ui";
import { formatDate, truncate } from "../lib/format";
import { useReports } from "../lib/store";

/*
 * Mes signalements : les informations envoyées à la rédaction depuis ce téléphone.
 * L'API ne renvoie pas (encore) le suivi d'un envoi : l'écran montre ce qui est sûr — envoyé et reçu —
 * et explique la suite. Une notification annoncera la vérification si elle est publiée (phase suivante).
 */
export default function Reports() {
  const { items } = useReports();
  const [last, ...previous] = items;

  return (
    <Screen tab="profil" label="Mes signalements">
      <Header title="Mes signalements" back="/profil" />
      <div className="flex flex-col gap-3.5 px-5 pt-3 pb-7">
        {!last ? (
          <EmptyState title="Aucun envoi pour l'instant" text="Quand aucune vérification ne correspond à un message, vous pouvez l'envoyer à la rédaction depuis « Vérifier ».">
            <Link to="/verifier" className="btn btn-dark h-11 text-sm">
              Vérifier une info
            </Link>
          </EmptyState>
        ) : (
          <>
            <div className="anim-rise rounded-3xl bg-coal p-[18px] text-white shadow-lift">
              <span className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-2.5 py-1 text-xs font-semibold">Dernier envoi</span>
              <p className="mt-3 text-base leading-[22px] font-semibold">« {truncate(last.text, 110)} »</p>
              <p className="mt-2 text-[12.5px] text-white/70">
                Envoyé le {formatDate(last.sentAt)}
                {last.withCapture ? " · avec une capture" : ""}
              </p>
            </div>
            <ol className="card px-4 py-3">
              {[
                { title: "Envoyé", text: "Votre message est parti", done: true },
                { title: "Reçu par la rédaction", text: "Ajouté à la boîte de réception de l'équipe", done: true },
                { title: "Examen par la rédaction", text: "Elle décide si elle vérifie cette information", done: false },
                { title: "Vérification publiée", text: "Si elle est vérifiée, elle apparaîtra dans l'application", done: false },
              ].map((step, index, steps) => (
                <li key={step.title} className="relative flex gap-3 pb-3 last:pb-0">
                  {index < steps.length - 1 && <span aria-hidden="true" className={`absolute top-8 bottom-0 left-[13px] w-0.5 ${step.done ? "bg-[#1E7A3E]" : "bg-gray-200"}`} />}
                  <span className={`relative flex h-7 w-7 flex-none items-center justify-center rounded-full ${step.done ? "bg-[#1E7A3E] text-white" : "border-2 border-gray-300 bg-white"}`}>
                    {step.done && <CheckIcon size={15} stroke={2.6} />}
                  </span>
                  <span>
                    <span className={`block text-sm font-semibold ${step.done ? "" : "text-gray-600"}`}>{step.title}</span>
                    <span className="block text-xs text-muted">{step.text}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="px-1 text-xs leading-[18px] text-muted">La rédaction choisit les informations qu'elle vérifie. Ces envois sont gardés sur ce téléphone seulement.</p>
            {previous.length > 0 && (
              <>
                <h2 className="mt-1 text-[17px] font-semibold">Envois précédents</h2>
                {previous.map((report) => (
                  <div key={report.id} className="card flex items-center gap-3.5 p-3.5">
                    <span className="flex h-10 w-10 flex-none items-center justify-center rounded-[13px] bg-[#E6F2EA] text-[#1E7A3E]">
                      <CheckIcon size={18} stroke={2.4} />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{report.text}</span>
                      <span className="block text-xs text-muted">Envoyé le {formatDate(report.sentAt)}</span>
                    </span>
                  </div>
                ))}
              </>
            )}
          </>
        )}
      </div>
    </Screen>
  );
}
