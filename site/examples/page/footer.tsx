"use client";
import { Footer, Text } from "interspan/pages";

/** Opens your consent manager's settings. */
const openCookieSettings = () => {};

export default function PageFooter() {
  return (
    <Footer
      logo={<Text as="span" size="heading">Tidewater</Text>}
      note="Perception that runs for hours and keeps its place."
      groups={[
        { name: "Product", items: [{ name: "Runtime", href: "#" }, { name: "Pricing", href: "#" }, { name: "Changelog", href: "#" }] },
        { name: "Research", items: [{ name: "Papers", href: "#" }, { name: "Datasets", href: "#" }] },
        { name: "Company", items: [{ name: "About", href: "#" }, { name: "Careers", href: "#" }, { name: "Contact", href: "#" }] },
        { name: "Legal", items: [{ name: "Terms", href: "#" }, { name: "Privacy", href: "#" }] },
      ]}
      legal="© 2026 Tidewater Lab"
      links={[{ name: "Cookie settings", onClick: openCookieSettings }]}
      social={[
        { name: "GitHub", href: "#", count: "1.2K" },
        { name: "X", href: "#" },
      ]}
    />
  );
}
