import { Button, Callout, Text } from "interspan/pages";

export default function CalloutAction() {
  return (
    <Callout
      tone="warning"
      action={
        <Button size="small" variant="secondary">
          Reload list
        </Button>
      }
    >
      <Text size="body">The list changed in another tab.</Text>
    </Callout>
  );
}
