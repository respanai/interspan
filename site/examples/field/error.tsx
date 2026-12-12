import { Field } from "@respan/paper";

export default function FieldError() {
  return <Field label="Email" name="email" type="email" defaultValue="name@" error="Enter a full email address" />;
}
