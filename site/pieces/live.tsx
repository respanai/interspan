"use client";
import { useState } from "react";
import { VideoBar, VideoFrame, type VideoRotation } from "interspan/react";

/** One camera on a stream, live. The wall shows two of them, one after the other. */
function Camera(props: { name: string; src: string; time: number }) {
  const [playing, setPlaying] = useState(false);
  const [rotation, setRotation] = useState<VideoRotation>(0);
  return (
    <VideoFrame
      label={`${props.name}, live`}
      chip={props.name}
      rotation={rotation}
      bar={<VideoBar kind="live" playing={playing} onPlay={setPlaying} time={props.time} rotation={{ value: rotation, onChange: setRotation }} />}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={props.src} alt="" />
    </VideoFrame>
  );
}

export default function Live() {
  return <Camera name="Market St" src="/sample-3.jpg" time={872.4} />;
}

export function LiveCorner() {
  return <Camera name="5th and Market" src="/sample-1.jpg" time={1204.8} />;
}
