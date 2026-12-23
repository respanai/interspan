import type { ReactNode } from "react";
import { modeScript } from "interspan/pages";
import "interspan/pages/style.css";
import "interspan/docs/style.css";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: modeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
