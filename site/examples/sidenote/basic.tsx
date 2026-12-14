import { Sidenote, Text } from "interspan/react";

export default function SidenoteBasic() {
  return (
    <Sidenote note="A remark the reader may skip without losing the thread.">
      <Text size="body">A paragraph of the document. The note beside it stands level with this first line, out of the way of reading.</Text>
    </Sidenote>
  );
}
