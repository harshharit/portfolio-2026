import { inOrder, key } from "@/lib/numbered-images";

export type Playlist = { title: string; cover: string; link: string };

const spotify = (id: string) => `https://open.spotify.com/playlist/${id}`;

/* cover: the file name in public/covers, without its number and ending. */
const DETAILS: Playlist[] = [
  { title: "ScoobyTunes", cover: "ScoobyTunes", link: spotify("7EbvORf4ccW64clz9OFYms") },
  { title: "2025", cover: "2025", link: spotify("0R54RciZIXZSn1X2ygLLPC") },
  { title: "Acid blues", cover: "Acidblues", link: spotify("7d3oaKUPve4uSjrhP7qstg") },
  { title: "groovin", cover: "groovin", link: spotify("3WE8nAyloYHHtXXfCJdz5x") },
  { title: "ChangedMan", cover: "ChangedMan", link: spotify("2bDY6CyXILFDJ35ZI19PG5") },
  { title: "speed garage", cover: "speedgarage", link: spotify("6PIo2mJwX76jicFxZTIB9j") },
  { title: "e party vibe", cover: "epartyvibe", link: spotify("4Sds02XcRQAj28uepH5GLg") },
  { title: "House", cover: "House", link: spotify("4Lf3cAHvCDmwdPLkXB0pnj") },
  { title: "2020 Rage", cover: "2020Rage", link: spotify("0rDsfnrpJTpjvmxXVVZMR9") },
  { title: "chaotic brainded", cover: "chaoticbrainded", link: spotify("46dm6UqnC97f5tP0yatqSF") },
  { title: "Hindhi", cover: "Hindi", link: spotify("78dcPqLzFbRL3kHCzE3lQz") },
  { title: "Only Tears", cover: "OnlyTears", link: spotify("0Z7GHPCav16uy3wLKIxcE7") },
  { title: "Peace", cover: "Peace", link: spotify("2gLi10t73K7pxjK9uoeSei") },
  { title: "Schleep", cover: "Schleep", link: spotify("58VkjDiR2MlyxkRbuflTbx") },
  { title: "sesh", cover: "sesh", link: spotify("0ScOcopwqtyvnkeStiX3Os") },
  { title: "rum n ass", cover: "rumnass", link: spotify("1we98AzCwo1aE4NRAQMaCe") },
];

/* To change the order, change the numbers in the file names in public/covers. */
const COVERS = inOrder(import.meta.glob("../../public/covers/*.{webp,jpg,jpeg,png,avif}", { eager: true, import: "default" }));

export const PLAYLISTS: Playlist[] = COVERS.flatMap(({ name, src }) => {
  const details = DETAILS.find(({ cover }) => key(cover) === key(name));
  return details ? [{ ...details, cover: src.src }] : [];
});
