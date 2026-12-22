"use client";
import { useState } from "react";
import { Button, Field, Form, Popover, Row } from "interspan/pages";

export default function PopoverBasic() {
  const [members, setMembers] = useState({ min: "5", max: "50" });
  const value = members.min || members.max ? `${members.min || "0"} to ${members.max || "any"}` : undefined;
  return (
    <Popover label="Members" value={value}>
      {(close) => (
        <Form
          density="compact"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            setMembers({ min: String(data.get("min")), max: String(data.get("max")) });
            close();
          }}
          actions={
            <>
              <Button variant="primary" type="submit">Apply</Button>
              <Button
                variant="plain"
                onClick={() => {
                  setMembers({ min: "", max: "" });
                  close();
                }}
              >
                Clear
              </Button>
            </>
          }
        >
          <Row gap={8}>
            <Field label="Min" name="min" type="number" min={0} defaultValue={members.min} />
            <Field label="Max" name="max" type="number" min={0} defaultValue={members.max} />
          </Row>
        </Form>
      )}
    </Popover>
  );
}
