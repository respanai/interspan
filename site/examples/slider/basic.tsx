"use client";
import { useState } from "react";
import { Slider, Stack } from "interspan/pages";

export default function SliderBasic() {
  const [zoom, setZoom] = useState(0.4);
  const [threshold, setThreshold] = useState(0.6);
  return (
    <Stack gap={24}>
      <Slider label="Zoom" min={0.1} max={1} step={0.05} value={zoom} onChange={setZoom} format="percent" />
      <Slider label="Confidence threshold" min={0} max={1} step={0.05} value={threshold} onChange={setThreshold} />
      <Slider label="Volume" min={0} max={100} value={70} onChange={() => {}} disabled />
    </Stack>
  );
}
