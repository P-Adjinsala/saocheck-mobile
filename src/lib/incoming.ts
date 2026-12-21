import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Capacitor } from "@capacitor/core";
import { Filesystem } from "@capacitor/filesystem";
import { CapacitorShareTarget, type ShareReceivedEvent } from "@capgo/capacitor-share-target";
import { writeStored } from "./store";

/*
 * Menu « Partager » d'Android : SaoCheck reçoit un texte, un lien ou une image envoyés depuis WhatsApp,
 * Facebook ou une autre application (extension @capgo/capacitor-share-target).
 * - texte → « Vérifier » (mode Texte), prérempli ;
 * - lien seul → « Vérifier » (mode Lien) ;
 * - image → « Analyser une image », image chargée.
 * Rien n'est envoyé : la personne choisit ensuite quoi faire.
 */

export type Incoming = { text: string; url: string; file: File | null };

let incoming: Incoming | null = null;

/** Transmet un contenu à l'écran suivant (ex. : image d'« Analyser une image » vers « Vérifier »). */
export function handOver(value: Incoming) {
  incoming = value;
}

/** Contenu partagé en attente, lu une fois par l'écran qui l'affiche. */
export function takeIncoming(): Incoming | null {
  const value = incoming;
  incoming = null;
  return value;
}

const URL_ONLY = /^\s*(https?:\/\/\S+)\s*$/i;

async function readSharedFile(uri: string, name: string, mimeType: string): Promise<File | null> {
  try {
    const response = await fetch(Capacitor.convertFileSrc(uri));
    const blob = await response.blob();
    return new File([blob], name || "image-partagee.jpg", { type: mimeType || blob.type || "image/jpeg" });
  } catch {
    return null;
  } finally {
    // L'extension garde une copie dans le cache : elle est supprimée une fois lue.
    Filesystem.deleteFile({ path: uri.startsWith("file://") ? uri : `file://${uri}` }).catch(() => {});
  }
}

async function toIncoming(event: ShareReceivedEvent): Promise<{ data: Incoming; to: string } | null> {
  const text = (event.texts ?? []).join("\n").trim();
  const image = (event.files ?? []).find((file) => file.mimeType?.startsWith("image/"));
  if (image) {
    const file = await readSharedFile(image.uri, image.name, image.mimeType);
    if (file) return { data: { text, url: "", file }, to: "/image" };
  }
  if (!text) return null;
  const link = URL_ONLY.exec(text);
  if (link) return { data: { text: "", url: link[1], file: null }, to: "/verifier?mode=lien" };
  return { data: { text, url: "", file: null }, to: "/verifier?mode=texte" };
}

/** Écoute les partages entrants (application Android uniquement), y compris celui qui a ouvert l'application. */
export function useShareTarget() {
  const navigate = useNavigate();
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const handle = CapacitorShareTarget.addListener("shareReceived", (event) => {
      void toIncoming(event).then((result) => {
        if (!result) return;
        incoming = result.data;
        writeStored("welcomed", true);
        navigate(result.to, { replace: false });
      });
    });
    return () => {
      void handle.then((listener) => listener.remove());
    };
  }, [navigate]);
}
