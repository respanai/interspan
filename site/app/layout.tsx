import type { Metadata } from "next";
import type { ReactNode } from "react";
import "interspan/pages/fonts.css";
import "interspan/pages/fonts-roboto-mono.css";
import "interspan/pages/tokens.css";
import "interspan/pages/interspan.css";
import { modeScript } from "interspan/pages";
import { RouterLinks } from "@/components/router-links";
import "./site.css";

export const metadata: Metadata = {
  title: { default: "Interspan", template: "%s · Interspan" },
  description: "Interspan, the Respan design system. Open source components for sites, docs and writing.",
  robots: { index: false },
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Blocking, in the head, before anything paints: the saved mode is set before the first frame. */}
        <script dangerouslySetInnerHTML={{ __html: modeScript }} />
        <link rel="preload" href="/fonts/respan-mono/respan-mono-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body>
        <RouterLinks>{children}</RouterLinks>
      </body>
    </html>
  );
}
