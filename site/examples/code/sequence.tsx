import { Diagram } from "interspan/pages";
import { drawDiagram } from "interspan/diagram";

const FLOW = `sequenceDiagram
  participant App
  participant Gateway
  participant Provider
  App->>Gateway: POST /chat/completions
  Gateway->>Provider: Request
  Provider-->>Gateway: 429
  Note over Gateway: Retry after backoff
  Gateway->>Provider: Request
  Provider-->>Gateway: 200
  Gateway-->>App: Reply`;

export default async function CodeSequence() {
  return <Diagram label="The gateway retries a rate-limited request before replying" diagram={await drawDiagram(FLOW)} />;
}
