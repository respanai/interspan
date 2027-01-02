"use client";
import { MessageMedia } from "interspan/pages";

export default function MessageMediaVideo() {
  return <MessageMedia items={[{ kind: "video", name: "walkthrough.mp4", src: "/sample.mp4", width: 1280, height: 720, duration: 12 }]} onOpen={() => {}} />;
}
