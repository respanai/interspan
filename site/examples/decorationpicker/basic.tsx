"use client";

import { useState } from "react";
import { DecorationPicker, type DecorationArt } from "interspan/pages";

export default function DecorationPickerBasic() {
  const [worn, setWorn] = useState<DecorationArt | null>("laurel");
  return (
    <DecorationPicker
      label="Decoration"
      name="Maya Patel"
      value={worn}
      onChange={setWorn}
      items={[
        { art: "leaves", tier: "common", name: "Leaves", earned: true },
        { art: "bolts", tier: "rare", name: "Bolts", earned: true },
        { art: "laurel", tier: "rare", name: "Laurel", earned: true },
        { art: "stars", tier: "epic", name: "Stars", earned: false, description: "Ship 50 changes" },
        { art: "flame", tier: "epic", name: "Flame", earned: false, description: "Ship every day for a month" },
        { art: "crown", tier: "legendary", name: "Crown", earned: false, description: "Best quarter on the team" },
      ]}
    />
  );
}
