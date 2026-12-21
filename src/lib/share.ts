import { Capacitor } from "@capacitor/core";
import { Share } from "@capacitor/share";

/*
 * Partage d'une vérification : feuille de partage d'Android dans l'application,
 * partage du navigateur sinon, et copie du lien en dernier recours.
 */

export async function shareLink(title: string, url: string): Promise<"shared" | "copied" | "cancelled"> {
  try {
    if (Capacitor.isNativePlatform()) {
      await Share.share({ title, text: title, url, dialogTitle: "Partager la vérification" });
      return "shared";
    }
    if (navigator.share) {
      await navigator.share({ title, text: title, url });
      return "shared";
    }
  } catch {
    return "cancelled";
  }
  return (await copyText(url)) ? "copied" : "cancelled";
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Ouvre WhatsApp avec le titre et le lien de la vérification. */
export const whatsappUrl = (title: string, url: string) => `https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`;

export const facebookUrl = (url: string) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
