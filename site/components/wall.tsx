import type { ComponentType } from "react";
import Usage from "@/pieces/usage";
import ApiKey from "@/pieces/api-key";
import Live from "@/pieces/live";
import Models from "@/pieces/models";
import Verify from "@/pieces/verify";
import Cost from "@/pieces/cost";
import Filters from "@/pieces/filters";
import Install from "@/pieces/install";
import Review from "@/pieces/review";
import Requests from "@/pieces/requests";
import Playground from "@/pieces/playground";
import Endpoints from "@/pieces/endpoints";
import Budget from "@/pieces/budget";
import Team from "@/pieces/team";

/** In reading order down each column: never two charts, two forms or two tables beside each other. */
const PIECES: { name: string; Piece: ComponentType }[] = [
  { name: "Usage", Piece: Usage },
  { name: "Create an API key", Piece: ApiKey },
  { name: "Live video", Piece: Live },
  { name: "Models", Piece: Models },
  { name: "Requests", Piece: Requests },
  { name: "Verify", Piece: Verify },
  { name: "Filters", Piece: Filters },
  { name: "Install", Piece: Install },
  { name: "Cost", Piece: Cost },
  { name: "Review queue", Piece: Review },
  { name: "Playground", Piece: Playground },
  { name: "Endpoints", Piece: Endpoints },
  { name: "Invite teammates", Piece: Team },
  { name: "Limits", Piece: Budget },
];

/** The wall: small finished pieces, live, made only of components. Nothing around them but a hairline. */
export function Wall() {
  return (
    <div className="wall">
      {PIECES.map(({ name, Piece }) => (
        <section key={name} className="wall-piece" aria-label={name}>
          <Piece />
        </section>
      ))}
    </div>
  );
}
