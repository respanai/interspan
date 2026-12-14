"use client";
import NextLink from "next/link";
import type { ReactNode } from "react";
import { LinkProvider } from "interspan/react";

/** Every Interspan link to a page of this site goes through Next.js, so moving between pages keeps the shell. */
export function RouterLinks(props: { children: ReactNode }) {
  return <LinkProvider component={NextLink}>{props.children}</LinkProvider>;
}
