import { releases } from "@/changelog";
import { Doc } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { NEWEST, Releases } from "@/components/releases";

const LEAD = "What changed before that, newest first.";

export const metadata = docMetadata("Earlier releases", LEAD, "/pages/changelog/earlier/", "Older Interspan releases and what changed in each.");

export default function Page() {
  return (
    <Doc path="/pages/changelog/earlier/" name="Earlier releases" lead={LEAD}>
      <Releases releases={releases.slice(NEWEST)} />
    </Doc>
  );
}
