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
            { art: "flag", name: "Goal met", count: 1, description: "A week at 100% or more" },
            { art: "flame", name: "Every day", count: 5, description: "Reached level 2" },
            { art: "crown", name: "First place", count: 3, description: "Best week on the team" },
          ]}
        />
      </Dialog>
    </>
  );
}
