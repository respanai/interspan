"use client";
import { Button, Row, toast } from "interspan/pages";

export default function ToastBasic() {
  return (
    <Row gap={8}>
      <Button onClick={() => toast({ title: "Digest sent to 12 people" })}>Note</Button>
      <Button
        onClick={() =>
          toast({
            tone: "success",
            title: "Project archived",
            action: { name: "Undo", onSelect: () => toast({ title: "Project restored" }) },
          })
        }
      >
        Success
      </Button>
      <Button onClick={() => toast({ tone: "warning", title: "Exported the first 10K rows", description: "Filter the table to export the rest." })}>Warning</Button>
      <Button
        onClick={() =>
          toast({
            tone: "error",
            title: "Couldn’t save the budget",
            description: "The server didn’t answer.",
            action: { name: "Retry", onSelect: () => toast({ tone: "success", title: "Budget saved" }) },
          })
        }
      >
        Error
      </Button>
    </Row>
  );
}
