"use client";
import { useEffect, useRef, useState } from "react";
import { Grid, Cell, VideoBar, VideoFrame } from "interspan/pages";

function Tile(props: { label: string; poster: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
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
  return (
    <VideoFrame
      label={props.label}
      chip={props.label}
      bar={
        <VideoBar
          kind="tile"
          playing={playing}
          onPlay={setPlaying}
          time={time}
          duration={duration}
          onSeek={(t) => {
            if (video.current) video.current.currentTime = t;
            setTime(t);
          }}
        />
      }
    >
      <video
        ref={video}
        src="/sample.mp4"
        poster={props.poster}
        muted
        playsInline
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onEnded={() => setPlaying(false)}
      />
    </VideoFrame>
  );
}

export default function VideoTiles() {
  return (
    <Grid>
      <Cell span={2}>
        <Tile label="Camera 2" poster="/sample-1.jpg" />
      </Cell>
      <Cell span={2}>
        <Tile label="Camera 4" poster="/sample-2.jpg" />
      </Cell>
    </Grid>
  );
}
