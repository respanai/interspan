import { OneTimeCode } from "interspan/pages";

export default function OneTimeCodeError() {
  return <OneTimeCode label="Code" name="code" length={4} error="That code has expired" />;
}
