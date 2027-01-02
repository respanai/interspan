import { onCleanup, onMount } from "solid-js";
import { watchMessages } from "./message-hover";

/** In a message with floating actions: they show as a pointer comes over its line. It draws nothing. */
export function MessageWatch() {
  onMount(() => onCleanup(watchMessages()));
  return null;
}
