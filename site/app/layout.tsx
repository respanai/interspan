import type { Metadata } from "next";
import type { ReactNode } from "react";
import "interspan/pages/fonts.css";
import "interspan/pages/fonts-roboto-mono.css";
import "interspan/pages/tokens.css";
import "interspan/pages/interspan.css";
import Script from "next/script";
import { themeScript } from "interspan/pages";
import "./site.css";

export const metadata: Metadata = {
  title: { default: "Interspan", template: "%s · Interspan" },
  description: "An open source design system for sites, docs and writing. Add a component with one command and own its source.",
  robots: { index: false },
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Script id="interspan-theme" strategy="beforeInteractive">
          {themeScript}
        </Script>
        {children}
      </body>
    </html>
  );
}
