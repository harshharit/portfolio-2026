import type { StaticImageData } from "next/image";

export type NumberedImage = { name: string; src: StaticImageData };

/* Images in the order of the number their file name starts with, as in "03-street-lamp.webp". Files
   without a number are left out. Two with the same number go by the rest of the name. */
export function inOrder(files: Record<string, unknown>): NumberedImage[] {
  return Object.entries(files)
    .flatMap(([path, src]) => {
      const file = path.slice(path.lastIndexOf("/") + 1).match(/^(\d+)[\s._-]+(.+)\.\w+$/);
      return file ? [{ order: Number(file[1]), name: file[2], src: src as StaticImageData }] : [];
    })
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
    .map(({ name, src }) => ({ name, src }));
}

/* Spelling that doesn't matter: "Acid blues", "acid-blues" and "Acidblues" are the same name. */
export const key = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
