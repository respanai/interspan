import { Button, Stack, Text } from "@respan/paper";

const WEIGHTS = [
  [400, "Regular"],
  [500, "Medium"],
  [600, "Semibold"],
  [700, "Bold"],
] as const;
const SET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 {}[]()<>=+-*/%&@#$";

/** A typeface: its name, a large sample, its character set, its weights and where to get it. */
export function Typeface(props: { name: string; family: "sans" | "mono"; download: string; note?: string }) {
  return (
    <div className="typeface" data-family={props.family}>
      <div className="typeface-head">
        <Stack gap={8}>
          <Text size="heading">{props.name}</Text>
          {props.note ? (
            <Text size="label" tone="soft">
              {props.note}
            </Text>
          ) : null}
        </Stack>
        <Button size="small" variant="secondary" href={props.download}>
          Download
        </Button>
      </div>
      <div className="typeface-sample">Aa 0123</div>
      <div className="typeface-set">{SET}</div>
      <div className="typeface-weights">
        {WEIGHTS.map(([w, n]) => (
          <Stack key={w} gap={8}>
            <div className="typeface-weight" data-weight={w}>
              {props.family === "mono" ? "req_8f2a" : "Hamburg"}
            </div>
            <Text size="label" tone="soft">
              {`${w} ${n}`}
            </Text>
          </Stack>
        ))}
      </div>
    </div>
  );
}

/** Inter and Respan Mono on one line at one size: heights and baseline match. */
export function Pairing() {
  return (
    <div className="typeface-pair">
      Request <span data-family="mono">req_8f2a1c</span> took <span data-family="mono">1,284</span> ms
    </div>
  );
}
