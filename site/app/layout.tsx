import type { Metadata } from "next";
import type { ReactNode } from "react";
import { preload } from "react-dom";
import "interspan/pages/fonts.css";
import "interspan/pages/fonts-roboto-mono.css";
import "interspan/pages/tokens.css";
import "interspan/pages/interspan.css";
import { modeScript } from "interspan/pages";
import { RouterLinks } from "@/components/router-links";
import { SkipLink } from "@/components/skip-link";
import inter from "@fontsource-variable/inter/files/inter-latin-opsz-normal.woff2";
import { SITE } from "@/components/meta";
import "./site.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Interspan", template: "%s · Interspan" },
  description:
    "Interspan is Respan's open source design system. React components, design tokens and an agent skill, installed with the shadcn CLI. MIT license.",
  applicationName: "Interspan",
};

export default function Layout({ children }: { children: ReactNode }) {
  // The two faces every page sets text in, fetched before the CSS asks for them.
  preload(inter, { as: "font", type: "font/woff2", crossOrigin: "" });
  preload("/fonts/respan-mono/respan-mono-latin.woff2", { as: "font", type: "font/woff2", crossOrigin: "" });
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Blocking, in the head, before anything paints: the saved mode is set before the first frame. */}
        <script dangerouslySetInnerHTML={{ __html: modeScript }} />
      </head>
      <body>
        <SkipLink />
        <RouterLinks>{children}</RouterLinks>
      </body>
    </html>
  );
}
