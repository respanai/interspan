import { ArtifactFrame } from "interspan/pages";

const REPORT = `<!doctype html><title>Weekly report</title><body style="margin:24px;font:16px/1.5 sans-serif"><h1>Weekly report</h1><p>12 tasks closed, 3 waiting for review.</p></body>`;

export default function ArtifactFrameBasic() {
  return <ArtifactFrame title="Weekly report" srcDoc={REPORT} />;
}
