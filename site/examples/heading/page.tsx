import { Button, Heading } from "interspan/pages";

export default function HeadingPage() {
  return (
    <Heading
      title="Team"
      description="Only people on this list can sign in. Times are Pacific."
      actions={
        <Button size="small" variant="primary">
          Add someone
        </Button>
      }
    />
  );
}
