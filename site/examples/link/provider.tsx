"use client";
import NextLink from "next/link";
import { Link, LinkProvider } from "interspan/pages";

export default function LinkRouter() {
  return (
    <LinkProvider component={NextLink}>
      <Link href="/pages/button/" variant="standalone">
        Button
      </Link>
    </LinkProvider>
  );
}
