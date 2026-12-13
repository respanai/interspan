"use client";
import { useState } from "react";
import { Field, Stack } from "interspan/pages";

export default function FieldBasic() {
  const [email, setEmail] = useState("");
  return (
    <Stack gap={24}>
      <Field
        size="large"
        label="Email"
        name="email"
        type="email"
        placeholder="name@example.com"
        value={email}
        onChange={setEmail}
      />
      <Field size="large" label="Message" name="message" multiline placeholder="Write as much as you need" />
    </Stack>
  );
}
