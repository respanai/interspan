import { OneTimeCode } from "interspan/pages";

export default function OneTimeCodeLetters() {
  return <OneTimeCode label="Recovery code" name="recovery" length={8} characters="letters and digits" />;
}
