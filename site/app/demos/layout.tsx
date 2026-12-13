import type { Metadata } from "next";
import type { ReactNode } from "react";
import { HoldMissingParts } from "@/components/stage";

/** The demos are made-up sites set in Interspan. Search engines skip them. */
export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function Layout(props: { children: ReactNode }) {
  return (
    <>
      <HoldMissingParts />
      {props.children}
    </>
  );
}
