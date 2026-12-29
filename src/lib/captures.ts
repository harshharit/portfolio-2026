import type { StaticImageData } from "next/image";
import { inOrder, key } from "@/lib/numbered-images";

export type Capture = { src: StaticImageData; alt: string };

/* To change the order, change the numbers in the file names in public/captures. */
const PHOTOS = inOrder(import.meta.glob("../../public/captures/*.{webp,jpg,jpeg,png,avif}", { eager: true, import: "default" }));

/* What each photo shows, for screen readers, by its file name without the number. */
const ALT = new Map(
  Object.entries({
    "red-blossoms": "Red blossoms on bare branches against a grey sky",
    "brick-wall-and-leaves": "Looking up past a red brick wall and green leaves to a cloudy blue sky",
    "street-lamp": "A street lamp lit at dusk, crossed by power lines",
    "white-dog": "A white dog resting on a rooftop in front of a weathered brick wall",
    "patterned-tiles": "A wall of overlapping ribbed tiles in white, gold and brown",
    "snowy-mountains": "Snow-covered mountains under a dark, cloudy sky, in black and white",
    "tower-and-crane": "A tower under construction next to a crane, above white rooftops, in black and white",
    sculpture: "A sculpture of a torso with open arms, set into a pale wall",
    "sunset-towers": "Apartment towers at sunset",
    "forest-lantern": "An old lamp post among tall trees, seen from below",
  }).map(([name, alt]) => [key(name), alt]),
);

const halves = <T>(list: T[]) => {
  const middle = Math.ceil(list.length / 2);
  return [list.slice(0, middle), list.slice(middle)];
};

/* The four columns of the "Through my lens" wall, left to right, each filled from the top down. On upright
   screens the first two and the last two each stack into one. */
export const CAPTURES: Capture[][] = halves(
  PHOTOS.map(({ name, src }) => ({ src, alt: ALT.get(key(name)) ?? name.replace(/[-_]+/g, " ") })),
).flatMap(halves);
