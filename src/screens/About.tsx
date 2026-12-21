import { aboutContent } from "@platform/content/public/about";
import { contactInfo } from "@platform/data/contactInfo";
import logo from "../assets/logo-full.png";
import { CheckIcon } from "../components/icons";
import { Header, Screen } from "../components/ui";
import { PHOTOS } from "../lib/photos";

/** À propos : les textes de la page « À propos » du site. */
export default function About() {
  const about = aboutContent.fr;
  return (
    <Screen tab="profil" label="À propos de SaoCheck">
      <Header title="À propos" back="/profil" />
      <div className="flex flex-col gap-3.5 px-5 pt-3 pb-7">
        <div className="card overflow-hidden">
          <img src={PHOTOS.team} alt="Atelier SaoCheck" className="h-40 w-full object-cover" />
          <div className="p-5">
            <img src={logo} alt="SaoCheck" className="h-14 w-auto" />
            <h2 className="mt-4 text-[22px] leading-7 font-semibold">{about.taglines.join(" ")}</h2>
            {about.purposeParagraphs.map((para, index) => (
              <p key={index} className="mt-2.5 text-sm leading-[21px] text-gray-600">
                {para}
              </p>
            ))}
          </div>
        </div>

        <h2 className="mt-1 text-[17px] font-semibold">Nos valeurs</h2>
        <div className="grid grid-cols-2 gap-2.5">
          {about.values.map((value) => (
            <div key={value} className="card flex items-center gap-2.5 px-3 py-3.5 text-[13.5px] font-semibold">
              <span className="flex h-8 w-8 flex-none items-center justify-center rounded-[10px] bg-brand-soft text-brand">
                <CheckIcon size={16} stroke={2.4} />
              </span>
              {value}
            </div>
          ))}
        </div>

        <div className="card p-4">
          <h2 className="text-[15px] font-semibold">{about.visionTitle}</h2>
          <p className="mt-1.5 text-sm leading-[21px] text-gray-600">{about.visionText}</p>
        </div>
        <div className="card p-4">
          <h2 className="text-[15px] font-semibold">{about.missionTitle}</h2>
          <ul className="mt-2 list-disc pl-5 text-sm leading-[21px] text-gray-600">
            {about.missions.map((mission) => (
              <li key={mission} className="mb-1.5">
                {mission}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[22px] bg-coal p-4 text-white">
          <p className="text-sm font-semibold">Une initiative de WenakLabs</p>
          <p className="mt-1 text-[13px] leading-5 text-white/75">
            {contactInfo.address.fr.join(" ")} · {contactInfo.email}
          </p>
        </div>
      </div>
    </Screen>
  );
}
