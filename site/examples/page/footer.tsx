"use client";
import { Footer, Text } from "interspan/react";

/** Opens your consent manager's settings. */
const openCookieSettings = () => {};

export default function PageFooter() {
  return (
    <Footer
      logo={<Text as="span" size="heading">Tidewater</Text>}
      note="Perception that runs for hours and keeps its place."
      groups={[
        { name: "Product", items: [{ name: "Runtime", href: "/runtime/" }, { name: "Pricing", href: "/pricing/" }, { name: "Changelog", href: "/changelog/" }] },
        { name: "Research", items: [{ name: "Papers", href: "/papers/" }, { name: "Datasets", href: "/datasets/" }] },
        { name: "Company", items: [{ name: "About", href: "/about/" }, { name: "Careers", href: "/careers/" }, { name: "Contact", href: "/contact/" }] },
        { name: "Legal", items: [{ name: "Terms", href: "/terms/" }, { name: "Privacy", href: "/privacy/" }] },
      ]}
      legal="© 2026 Tidewater Lab"
      links={[{ name: "Cookie settings", onClick: openCookieSettings }]}
      social={[
        { name: "GitHub", href: "https://github.com/", count: "1.2K" },
        { name: "X", href: "https://x.com/" },
      ]}
    />
  );
}
