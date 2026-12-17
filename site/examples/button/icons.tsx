import { Button } from "interspan/pages";

// Any 24 by 24 line icon. The button sizes it and gives it the label's color.
const Plus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 5v14M5 12h14" />
  </svg>
);
const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
const Refresh = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5" />
  </svg>
);

export default function ButtonIcons() {
  return (
    <>
      <Button size="small" variant="primary" leftIcon={<Plus />}>
        New flag
      </Button>
      <Button size="small" variant="secondary" leftIcon={<Plus />}>
        Add key
      </Button>
      <Button size="small" variant="secondary" rightIcon={<Arrow />}>
        Open logs
      </Button>
      <Button size="small" variant="plain" icon={<Refresh />} label="Refresh" />
      <Button size="large" variant="secondary" icon={<Refresh />} label="Refresh" />
    </>
  );
}
