import { Field } from "interspan/react";

export default function FieldError() {
  return (
    <Field
      size="large"
      label="Email"
      name="email"
      type="email"
      defaultValue="name@"
      error="Enter a full email address"
    />
  );
}
