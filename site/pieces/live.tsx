"use client";
import { useState } from "react";
import { VideoBar, VideoFrame, type VideoRotation } from "interspan/pages";

export default function Live() {
  const [playing, setPlaying] = useState(false);
  const [rotation, setRotation] = useState<VideoRotation>(0);
  return (
    <VideoFrame
      label="Front gate, live"
      chip="Front gate"
      rotation={rotation}
      bar={<VideoBar kind="live" playing={playing} onPlay={setPlaying} time={872.4} rotation={{ value: rotation, onChange: setRotation }} />}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/sample-3.jpg" alt="" />
    </VideoFrame>
  );
}
