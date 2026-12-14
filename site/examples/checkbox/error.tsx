import { Checkbox } from "interspan/react";

export default function CheckboxError() {
  return <Checkbox label="I agree to the terms" name="terms" required error="Agree to the terms to go on." />;
}
