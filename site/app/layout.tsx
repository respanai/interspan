import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@respan/paper/fonts.css";
import "@respan/paper/tokens.css";
import "@respan/paper/paper.css";
import { themeScript } from "@respan/paper";
import "./site.css";

export const metadata: Metadata = {
  title: { default: "Respan Design", template: "%s · Respan Design" },
  description: "The design systems Respan builds with.",
  robots: { index: false },
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
