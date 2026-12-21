import { Capacitor } from "@capacitor/core";
import { Directory, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import { educationContent } from "@platform/content/public/education";
import { certificateBlob, certificateFileName, downloadCertificate, isPrintableName, type CertificateInput } from "@platform/components/public/course/certificate";

/*
 * Attestation de fin de cours : le générateur PDF de la plateforme, sans envoi au serveur.
 * Dans le navigateur, le PDF est téléchargé ; sur Android, il est enregistré puis proposé au partage
 * (enregistrer dans Fichiers, envoyer sur WhatsApp…), car la vue web ne sait pas télécharger un fichier.
 */

export { isPrintableName };

type Input = Omit<CertificateInput, "locale" | "texts">;

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function saveCertificate(input: Input): Promise<void> {
  const full: CertificateInput = { ...input, locale: "fr-FR", texts: educationContent.fr.parcours.pdf };
  if (!Capacitor.isNativePlatform()) {
    await downloadCertificate(full);
    return;
  }
  const data = await toBase64(await certificateBlob(full));
  const file = await Filesystem.writeFile({ path: certificateFileName(input.slug), data, directory: Directory.Cache });
  await Share.share({ title: "Attestation SaoCheck", files: [file.uri], dialogTitle: "Enregistrer ou envoyer l'attestation" });
}
