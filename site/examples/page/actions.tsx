import { Button, Header, Text } from "interspan/pages";

export default function PageActions() {
  return (
    <Header
      brand={{ logo: <Text as="span" size="heading">Tidewater</Text>, href: "/", label: "Tidewater" }}
      home="/"
      actions={
        <Button size="small" variant="primary" href="/keys/">
          Get API key
        </Button>
      }
    />
  );
}
