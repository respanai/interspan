"use client";
import { Button, Field, Form } from "interspan/pages";

export default function FormCompact() {
  return <Form size="small" density="compact" onSubmit={(e) => e.preventDefault()} actions={<Button variant="primary" type="submit">Comment</Button>} note="Shared with the team">
    <Field label="Subject" name="subject" defaultValue="Search review" />
    <Field hint="Keep it brief" label="Comment" name="comment" placeholder="Add your thoughts" multiline />
  </Form>;
}
