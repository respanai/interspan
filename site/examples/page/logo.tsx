import { Header } from "interspan/pages";

/** A wordmark drawn 96 by 20. */
function Wordmark() {
  return (
    <svg viewBox="0 0 96 20" fill="currentColor" aria-hidden="true">
      <rect width="20" height="20" />
      <rect x="28" width="68" height="4" />
      <rect x="28" y="8" width="52" height="4" />
      <rect x="28" y="16" width="60" height="4" />
    </svg>
  );
}

export default function PageLogo() {
  return <Header brand={{ logo: <Wordmark />, href: "#", label: "Tidewater", logoSize: "large" }} home="#" name="Research" />;
}
