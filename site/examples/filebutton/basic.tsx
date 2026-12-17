"use client";
import { FileButton } from "interspan/pages";

export default function FileButtonBasic() {
  return (
    <FileButton size="small" variant="primary" accept="image/png,image/jpeg" onFiles={() => {}}>
      Upload image
    </FileButton>
  );
}
