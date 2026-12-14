"use client";
import { useEffect, useRef, useState } from "react";
import { VideoBar, VideoFrame, type VideoRotation } from "interspan/react";

export default function VideoLive() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [since, setSince] = useState(0);
  const [rotation, setRotation] = useState<VideoRotation>(0);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (playing) void v.play().catch(() => setPlaying(false));
    else v.pause();
    if (!playing) return;
    const tick = setInterval(() => setSince((s) => s + 0.1), 100);
    return () => clearInterval(tick);
  }, [playing]);
  return (
    <VideoFrame
      label="Front gate, live"
      chip="Front gate"
      rotation={rotation}
      bar={<VideoBar kind="live" playing={playing} onPlay={setPlaying} time={since} rotation={{ value: rotation, onChange: setRotation }} />}
    >
      <video ref={video} src="/sample.mp4" poster="/sample-3.jpg" muted loop playsInline autoPlay />
    </VideoFrame>
  );
}
