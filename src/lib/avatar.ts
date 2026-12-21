import { PROFILE_LIMITS } from "@platform/types/user";

/*
 * Photo de profil réduite sur le téléphone : carré centré de 256 px, en WebP (JPEG sinon),
 * sous la limite de l'API (data URL de 400 000 caractères). Même procédé que la page Paramètres du site.
 */

const AVATAR_SIZE = 256;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Image illisible"));
    };
    image.src = url;
  });
}

export async function resizeAvatar(file: File): Promise<string> {
  const image = await loadImage(file);
  const side = Math.min(image.naturalWidth, image.naturalHeight);
  if (!side) throw new Error("Image vide");

  const size = Math.min(AVATAR_SIZE, side);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas indisponible");

  const sx = (image.naturalWidth - side) / 2;
  const sy = (image.naturalHeight - side) / 2;
  const draw = (background?: string) => {
    context.clearRect(0, 0, size, size);
    if (background) {
      context.fillStyle = background;
      context.fillRect(0, 0, size, size);
    }
    context.imageSmoothingQuality = "high";
    context.drawImage(image, sx, sy, side, side, 0, 0, size, size);
  };

  draw();
  for (const quality of [0.86, 0.72, 0.58]) {
    const webp = canvas.toDataURL("image/webp", quality);
    if (!webp.startsWith("data:image/webp")) break;
    if (webp.length <= PROFILE_LIMITS.avatar) return webp;
  }
  draw("#ffffff");
  for (const quality of [0.86, 0.72, 0.58, 0.44]) {
    const jpeg = canvas.toDataURL("image/jpeg", quality);
    if (jpeg.length <= PROFILE_LIMITS.avatar) return jpeg;
  }
  throw new Error("Photo trop lourde");
}
