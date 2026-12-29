import type { Metadata } from "next";
import { Albert_Sans, Manrope } from "next/font/google";
import "./globals.css";

/* The site's two fonts: this one for headings and names, */
const albertSans = Albert_Sans({
  variable: "--font-albert-sans",
  subsets: ["latin"],
});

/* and this one for all other text. */
const manrope = Manrope({
  variable: "--font-sans",
  subsets: ["latin"],
});

/* The live address. Shared links need it to find the preview image: change it here for an own domain. */
const SITE_URL = "https://harshharit.harshharit20.workers.dev";
const TITLE = "Harsh Harit | Full Stack Developer";
const DESCRIPTION =
  "Portfolio of Harsh Harit, a full stack developer from Noida, India, building modern web apps with a focus on performance and design.";

/* The icons and the preview image for shared links are the files next to this one: favicon.ico,
   icon.svg, apple-icon.png and opengraph-image.jpg. */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { type: "website", url: "/", siteName: "Harsh Harit", title: TITLE, description: DESCRIPTION, locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`dark ${manrope.variable} ${albertSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
