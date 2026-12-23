import { A } from "@solidjs/router";
import { Link, LinkProvider } from "@interspan/solid";

export default function LinkRouter() {
  return (
    <LinkProvider component={A}>
      <Link href="/pages/button/" variant="standalone">
        Button
      </Link>
    </LinkProvider>
  );
}
