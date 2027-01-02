"use client";

import { useState } from "react";
import { DecorationPicker, Tabs, type DecorationArt, type DecorationChoice } from "interspan/pages";

const items: DecorationChoice[] = [
  { art: "leaves", tier: "common", name: "Leaves", earned: true },
  { art: "bolts", tier: "rare", name: "Bolts", earned: true },
  { art: "laurel", tier: "rare", name: "Laurel", earned: true },
];

const worn = (art: DecorationArt | null) => items.find((item) => item.art === art);

export default function DecorationPickerParts() {
  const [face, setFace] = useState<DecorationArt | null>("laurel");
  const [banner, setBanner] = useState<DecorationArt | null>("leaves");
  const both = (art: DecorationArt | null) => {
    setFace(art);
    setBanner(art);
  };
  return (
    <Tabs
      label="Look"
      variant="switch"
      tabs={[
        { name: "Set", content: <DecorationPicker label="Set" hideLabel name="Maya Patel" items={items} value={face === banner ? face : undefined} onChange={both} /> },
        { name: "Frame", content: <DecorationPicker label="Frame" hideLabel part="face" other={worn(banner)} name="Maya Patel" items={items} value={face} onChange={setFace} /> },
        { name: "Background", content: <DecorationPicker label="Background" hideLabel part="banner" other={worn(face)} name="Maya Patel" items={items} value={banner} onChange={setBanner} /> },
      ]}
    />
  );
}
