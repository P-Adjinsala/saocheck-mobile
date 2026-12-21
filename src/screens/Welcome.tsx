import { Link, useNavigate } from "react-router-dom";
import { ArrowRightIcon, CheckIcon } from "../components/icons";
import { PHOTOS } from "../lib/photos";
import { useWelcomed } from "../lib/store";
import { verdictOf } from "../lib/verdicts";

/** Bienvenue, au premier lancement : photo d'un atelier SaoCheck, puis le panneau bleu nuit et « Commencer ». */
export default function Welcome() {
  const navigate = useNavigate();
  const [, setWelcomed] = useWelcomed();
  const start = () => {
    setWelcomed(true);
    navigate("/accueil", { replace: true });
  };
  const faux = verdictOf("faux");
  const vrai = verdictOf("vrai");

  return (
    <div className="flex flex-1 flex-col overflow-y-auto bg-coal">
      <div className="relative flex flex-[1.15] items-center justify-center rounded-bl-[48px] bg-white" style={{ paddingTop: "var(--top)" }}>
        <div className="relative h-[250px] w-[250px]">
          <span aria-hidden="true" className="absolute inset-0 rounded-full bg-[#F3F3F5]" />
          <img src={PHOTOS.welcome} alt="Atelier d'éducation aux médias animé par SaoCheck" className="anim-pop absolute inset-[18px] h-[214px] w-[214px] rounded-full object-cover" />
          {faux.stamp && (
            <span className="anim-rise absolute -top-2 -left-4 flex h-[70px] w-[70px] items-center justify-center rounded-[22px] bg-white shadow-lift" style={{ animationDelay: ".15s" }}>
              <img src={faux.stamp} alt="" className="h-[54px] w-auto" />
            </span>
          )}
          {vrai.stamp && (
            <span className="anim-rise absolute -right-5 bottom-6 flex h-[64px] w-[64px] items-center justify-center rounded-[20px] bg-white shadow-lift" style={{ animationDelay: ".3s" }}>
              <img src={vrai.stamp} alt="" className="h-[48px] w-auto" />
            </span>
          )}
          <span className="anim-rise absolute top-6 -right-3 flex h-10 w-10 items-center justify-center rounded-xl rounded-bl-sm bg-brand text-white shadow-lift" style={{ animationDelay: ".45s" }}>
            <CheckIcon size={20} stroke={2.6} />
          </span>
        </div>
      </div>

      {/* Raccord en S entre la partie blanche et le panneau bleu nuit. */}
      <div aria-hidden="true" className="h-12 bg-white">
        <div className="h-full rounded-tr-[48px] bg-coal" />
      </div>

      <div className="flex flex-col items-center px-8 text-center text-white" style={{ paddingBottom: "calc(var(--bottom) + 28px)" }}>
        <h1 className="text-[26px] leading-[34px] font-semibold">Vérifier avant de partager</h1>
        <p className="mt-3 max-w-[300px] text-[13.5px] leading-[21px] text-white/65">
          Les vérifications de la rédaction SaoCheck, des outils pour analyser un message ou une image, et des cours pour repérer la désinformation.
        </p>
        <button type="button" onClick={start} className="btn btn-red mt-7 h-[52px] px-7">
          Commencer <ArrowRightIcon size={18} />
        </button>
        <p className="mt-5 text-[13px] text-white/60">
          Membre de la rédaction ?{" "}
          <Link to="/equipe/connexion" onClick={() => setWelcomed(true)} className="font-semibold text-white">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
