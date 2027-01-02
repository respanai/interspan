import { Avatar, BrandMark, Link, Text } from "interspan/pages";

export default function Example() {
  return (
    <Text>
      The numbers are in{" "}
      <Link
        variant="tag"
        href="/pages/link/"
        icon={
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M3 1.5h6l4 4v9H3ZM9 1.5v4h4" />
          </svg>
        }
      >
        Build report
      </Link>
      , ask{" "}
      <Link variant="tag" href="/pages/avatar/" icon={<Avatar name="Carol Reed" size="small" />}>
        Carol
      </Link>{" "}
      about them. The fix is{" "}
      <Link variant="tag" tone="success" href="https://github.com/" icon={<BrandMark name="github" decorative />}>
        #365 merged
      </Link>
      .
    </Text>
  );
}
