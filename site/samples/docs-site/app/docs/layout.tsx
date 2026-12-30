import type { ReactNode } from "react";
import { DocsShell } from "interspan/docs";
import { data, sets } from "@/lib/docs";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DocsShell
      brand={{ logo: "Acme", href: "/", label: "Acme" }}
      name="Docs"
      sets={sets.map(({ key, name, href }) => ({ key, name, href }))}
      data={data}
    >
      {children}
    </DocsShell>
  );
}
