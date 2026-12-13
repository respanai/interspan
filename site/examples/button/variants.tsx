import { Button } from "interspan/pages";

export default function ButtonVariants() {
  return (
    <>
      <Button size="small" variant="primary">
        Primary
      </Button>
      <Button size="small" variant="bracket">
        Bracket
      </Button>
      <Button size="small" variant="secondary">
        Secondary
      </Button>
      <Button size="small" variant="plain">
        Plain
      </Button>
      <Button size="small" variant="danger">
        Delete
      </Button>
    </>
  );
}
