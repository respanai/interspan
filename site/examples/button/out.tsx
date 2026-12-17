import { Button } from "interspan/pages";

export default function ButtonOut() {
  return (
    <>
      <Button size="small" href="https://github.com/respanai/interspan">
        Source
      </Button>
      <Button size="small" href="https://platform.respan.ai" newTab={false}>
        Gateway platform
      </Button>
    </>
  );
}
