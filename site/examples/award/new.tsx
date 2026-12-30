"use client";

import { useState } from "react";
import { Award, Button, Dialog, NewAwards, Row } from "interspan/pages";

export default function AwardNew() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Row gap={24}>
        <Award art="chest" name="3 new badges" count={1} size="large" />
        <Button onClick={() => setOpen(true)}>Open</Button>
      </Row>
      <Dialog open={open} onClose={() => setOpen(false)} title="3 new badges" width="wide">
        <NewAwards
          label="New badges"
          items={[
            { art: "flag", name: "Goal met", count: 1, was: 0, description: "A week at 100% or more" },
            { art: "flame", name: "Every day", count: 5, was: 4, description: "Shipped all seven days" },
            { art: "crown", name: "First place", count: 3, was: 2, description: "Best week on the team" },
          ]}
        />
      </Dialog>
    </>
  );
}
