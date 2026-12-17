import { Diagram } from "interspan/pages";
import { drawDiagram } from "interspan/diagram";

const FLOW = `flowchart LR
  App --> Gateway
  Gateway --> Cached{Cached?}
  Cached -- yes --> Reply
  Cached -- no --> Provider
  Provider --> Reply`;

export default async function CodeDiagram() {
  return <Diagram label="A request goes through the gateway, which replies from cache or calls the provider" diagram={await drawDiagram(FLOW)} />;
}
