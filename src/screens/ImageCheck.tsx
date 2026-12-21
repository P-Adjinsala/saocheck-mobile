import { useEffect, useRef, useState } from "react";
import SubmitSheet from "../components/SubmitSheet";
import { useToast } from "../components/Toast";
import { useNavigate } from "react-router-dom";
import { CameraIcon, ChevronDownIcon, SearchIcon, SendIcon } from "../components/icons";
import { Header, Screen, Sheet } from "../components/ui";
import { formatDateTime } from "../lib/format";
import { handOver, takeIncoming } from "../lib/incoming";

/*
 * Analyser une image : les métadonnées sont lues sur le téléphone (exifr), l'image n'est envoyée nulle part.
 * La recherche inversée ouvre le service choisi ; la personne y dépose l'image elle-même, après un avertissement.
 */

type Meta = { date: string | null; device: string | null; gps: string | null; size: string | null; type: string };

const SERVICES = [
  { name: "Google Lens", url: "https://lens.google.com/" },
  { name: "Yandex", url: "https://yandex.com/images/" },
  { name: "Bing", url: "https://www.bing.com/visualsearch" },
  { name: "TinEye", url: "https://tineye.com/" },
];

const TIPS = [
  ["Chercher l'image la plus ancienne", "La recherche inversée montre où l'image a déjà été publiée. La plus ancienne version indique souvent son vrai contexte."],
  ["Observer les détails", "Panneaux, plaques, langue, météo, végétation : ils permettent de vérifier le lieu et la saison."],
  ["Se méfier des métadonnées vides", "WhatsApp et Facebook effacent la date et le lieu des photos : leur absence ne prouve rien."],
];

function dimensions(file: File): Promise<string | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve(`${img.naturalWidth} × ${img.naturalHeight} px`);
      URL.revokeObjectURL(url);
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

async function readMeta(file: File): Promise<Meta> {
  const size = await dimensions(file);
  const type = file.type.replace("image/", "").toUpperCase() || "Image";
  try {
    const { parse } = await import("exifr");
    const exif = (await parse(file, { gps: true, pick: ["DateTimeOriginal", "CreateDate", "Make", "Model", "latitude", "longitude"] })) as
      | Record<string, unknown>
      | undefined;
    const when = (exif?.DateTimeOriginal ?? exif?.CreateDate) as Date | undefined;
    const device = [exif?.Make, exif?.Model].filter(Boolean).join(" ") || null;
    const lat = exif?.latitude as number | undefined;
    const lon = exif?.longitude as number | undefined;
    return {
      date: when instanceof Date ? formatDateTime(when.toISOString()) : null,
      device,
      gps: typeof lat === "number" && typeof lon === "number" ? `${lat.toFixed(4)}, ${lon.toFixed(4)}` : null,
      size,
      type,
    };
  } catch {
    return { date: null, device: null, gps: null, size, type };
  }
}

export default function ImageCheck() {
  const input = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const toast = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [service, setService] = useState<(typeof SERVICES)[number] | null>(null);
  const [tip, setTip] = useState<number | null>(0);
  const [submit, setSubmit] = useState(false);

  // Image reçue par le menu « Partager » d'Android.
  useEffect(() => {
    const shared = takeIncoming();
    if (shared?.file) void pick(shared.file);
    // Lecture unique à l'ouverture de l'écran.
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function pick(next: File | undefined) {
    if (!next) return;
    if (preview) URL.revokeObjectURL(preview);
    setFile(next);
    setPreview(URL.createObjectURL(next));
    setMeta(null);
    setMeta(await readMeta(next));
  }

  const cells: [string, string | null][] = meta
    ? [
        ["Date de prise", meta.date],
        ["Appareil", meta.device],
        ["Lieu (GPS)", meta.gps],
        ["Dimensions", meta.size],
      ]
    : [];

  return (
    <>
      <Screen tab="verifier" label="Analyser une image">
        <Header title="Analyser une image" back="/accueil" />
        <div className="flex flex-col gap-3.5 px-5 pt-3 pb-7">
          <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => void pick(e.target.files?.[0])} />
          {preview ? (
            <div className="relative overflow-hidden rounded-3xl shadow-lift">
              <img src={preview} alt="Image à analyser" className="h-56 w-full bg-gray-900 object-cover" />
              <span className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(17,24,39,0) 55%, rgba(17,24,39,.65) 100%)" }} />
              <button type="button" onClick={() => input.current?.click()} className="tap absolute top-3 left-3 rounded-xl border-0 bg-white/95 px-3 py-1.5 text-xs font-semibold">
                Changer d'image
              </button>
              {meta?.size && (
                <span className="absolute bottom-3 left-3.5 text-xs text-white">
                  {meta.size} · {meta.type}
                </span>
              )}
            </div>
          ) : (
            <button type="button" onClick={() => input.current?.click()} className="tap card flex h-52 flex-col items-center justify-center gap-3 border-2 border-dashed border-gray-300 text-sm font-semibold text-gray-700">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-brand">
                <CameraIcon size={24} />
              </span>
              Choisir une image ou prendre une photo
              <span className="text-xs font-normal text-muted">Elle reste sur votre téléphone</span>
            </button>
          )}

          {file && (
            <div className="card p-4">
              <p className="mb-2.5 text-[13px] font-semibold">Métadonnées lues sur le téléphone</p>
              {meta ? (
                <div className="grid grid-cols-2 gap-2">
                  {cells.map(([label, value]) => (
                    <div key={label} className="rounded-[14px] bg-page px-3 py-2.5">
                      <span className="block text-[11.5px] text-muted">{label}</span>
                      <span className="mt-0.5 block text-[13.5px] font-semibold break-words">{value ?? "Absent"}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[13px] text-muted">Lecture…</p>
              )}
              <p className="mt-2.5 text-xs leading-[17px] text-muted">WhatsApp et Facebook effacent souvent ces informations : leur absence ne prouve rien.</p>
            </div>
          )}

          <div className="card p-4">
            <p className="text-[13px] font-semibold">Recherche inversée</p>
            <p className="mt-0.5 text-xs text-muted">Retrouver où et quand l'image est déjà parue</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {SERVICES.map((item) => (
                <button key={item.name} type="button" onClick={() => setService(item)} className="tap h-[46px] rounded-xl border border-gray-200 bg-white text-[13px] font-semibold">
                  {item.name}
                </button>
              ))}
            </div>
          </div>

          <div className="card overflow-hidden">
            {TIPS.map(([title, text], index) => (
              <div key={title} className={index ? "border-t border-[#F0F0F2]" : ""}>
                <button type="button" aria-expanded={tip === index} onClick={() => setTip(tip === index ? null : index)} className="flex w-full items-center justify-between gap-3 border-0 bg-transparent px-4 py-3.5 text-left text-[13.5px] font-semibold">
                  {title}
                  <ChevronDownIcon size={18} className={`flex-none transition-transform ${tip === index ? "rotate-180" : ""}`} />
                </button>
                {tip === index && <p className="anim-fade px-4 pb-3.5 text-[13px] leading-5 text-gray-600">{text}</p>}
              </div>
            ))}
          </div>

          {file && (
            <button
              type="button"
              onClick={() => {
                handOver({ text: "", url: "", file });
                navigate("/verifier?mode=capture");
              }}
              className="btn btn-dark h-12 text-sm"
            >
              <SearchIcon size={17} /> C'est une capture d'un message ? La vérifier
            </button>
          )}
          {file && (
            <button type="button" onClick={() => setSubmit(true)} className="btn btn-soft h-12 text-sm">
              <SendIcon size={17} /> Envoyer l'image à la rédaction
            </button>
          )}
        </div>
      </Screen>

      <Sheet open={Boolean(service)} onClose={() => setService(null)} label="Ouvrir la recherche inversée">
        {service && (
          <>
            <h2 className="text-[17px] font-semibold">Ouvrir {service.name} ?</h2>
            <p className="mt-2 text-sm leading-[21px] text-gray-600">
              {service.name} s'ouvre dans le navigateur. Choisissez-y l'image depuis votre galerie : elle sera alors envoyée à {service.name}, selon ses propres conditions. SaoCheck ne la reçoit pas.
            </p>
            <div className="mt-5 flex gap-2.5">
              <button type="button" onClick={() => setService(null)} className="btn flex-1 bg-page text-ink">
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  window.open(service.url, "_blank", "noopener");
                  setService(null);
                }}
                className="btn btn-dark flex-1"
              >
                Continuer
              </button>
            </div>
          </>
        )}
      </Sheet>
      <SubmitSheet
        open={submit}
        onClose={() => setSubmit(false)}
        onSent={() => {
          setSubmit(false);
          toast("Image envoyée à la rédaction");
        }}
        text=""
        capture={file}
      />
    </>
  );
}
