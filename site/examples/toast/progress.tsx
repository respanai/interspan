"use client";
import { Button, toast } from "interspan/pages";

function exportRows() {
  const total = 4;
  let done = 0;
  const cancel = { name: "Cancel", onSelect: () => (clearInterval(timer), toast({ id, title: "Export canceled" })) };
  const id = toast({ tone: "loading", title: "Preparing export…", action: cancel });
  const timer = setInterval(() => {
    done++;
    if (done < total) return toast({ id, tone: "loading", title: `Exporting ${done}K of ${total}K rows…`, action: cancel });
    clearInterval(timer);
    toast({ id, tone: "success", title: `Exported ${total}K rows` });
  }, 900);
}

export default function ToastProgress() {
  return <Button onClick={exportRows}>Export</Button>;
}
