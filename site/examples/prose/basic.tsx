import { Prose } from "interspan/react";

export default function ProseBasic() {
  return (
    <Prose>
      <h2>A heading</h2>
      <p>
        A paragraph with a <a href="/docs/">link</a> and some <code>code</code>.
      </p>
      <ul>
        <li>A point</li>
        <li>Another point</li>
      </ul>
      <h3>A smaller heading</h3>
      <p>Another paragraph.</p>
    </Prose>
  );
}
