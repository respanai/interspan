"use client";
import { useEffect, useRef, useState } from "react";
import { Segmented, Stack, VideoBar, VideoFrame, VideoToolbar, type VideoRotation } from "interspan/pages";

export default function VideoClip() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1);
  const [rotation, setRotation] = useState<VideoRotation>(0);
  const [tool, setTool] = useState("box");
  useEffect(() => {
    // The video may have read its length before the page took over; take it from the element.
    const v = video.current;
    if (v && v.readyState >= 1) setDuration(v.duration);
  }, []);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (playing) void v.play();
    else v.pause();
  }, [playing]);
  useEffect(() => {
    if (video.current) video.current.playbackRate = rate;
  }, [rate]);
  const copyLink = () => void navigator.clipboard?.writeText(location.href);
  // The page owns its keys: Space plays and pauses, L copies the link. Here they work while the pointer is on the
  // player, so Space still scrolls the rest of this page.
  const isOver = useRef(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!isOver.current) return;
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, select, [contenteditable='true']"))
        return;
      if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.key.toLowerCase() === "l" && !e.metaKey && !e.ctrlKey) copyLink();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <div onPointerEnter={() => (isOver.current = true)} onPointerLeave={() => (isOver.current = false)}>
      <Stack gap={8}>
        <VideoFrame
          label="Loading dock, camera 4"
          rotation={rotation}
          bar={
            <VideoBar
              kind="clip"
              playing={playing}
              onPlay={setPlaying}
              time={time}
              duration={duration}
              onSeek={(t) => {
                if (video.current) video.current.currentTime = t;
                setTime(t);
              }}
              playKeys="Space"
              rate={{ value: rate, options: [0.5, 1, 2], onChange: setRate }}
              rotation={{ value: rotation, onChange: setRotation }}
              actions={[{ label: "Copy link", keys: "L", onPress: copyLink }]}
            />
          }
        >
          <video
            ref={video}
            src="/sample.mp4"
            poster="/sample-poster.jpg"
            muted
            playsInline
            preload="metadata"
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onEnded={() => setPlaying(false)}
          />
        </VideoFrame>
        <VideoToolbar
          start={
            <Segmented
              label="Tool"
              value={tool}
              onChange={setTool}
              options={[
                { value: "box", label: "Box" },
                { value: "point", label: "Point" },
              ]}
            />
          }
        />
      </Stack>
    </div>
  );
}
