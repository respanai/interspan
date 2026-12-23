import { Link } from "interspan/pages";
import { releases } from "@/changelog";
import { Doc } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { NEWEST, Releases } from "@/components/releases";

const LEAD = "What changed, newest first. Before 1.0, a minor can break.";

export const metadata = docMetadata("Changelog", LEAD, "/pages/changelog/", "Every Interspan release and what changed, newest first.");

export default function Page() {
  return (
    <Doc path="/pages/changelog/" name="Changelog" lead={LEAD}>
      <Releases releases={releases.slice(0, NEWEST)} />
      <Link href="/pages/changelog/earlier/" variant="standalone">
        Earlier releases
      </Link>
    </Doc>
  );
}
