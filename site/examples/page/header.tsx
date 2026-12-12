import { Button, Header, Text } from "interspan/pages";

export default function PageHeader() {
  return (
    <Header
      brand={{ logo: <Text as="span" size="heading">Tidewater</Text>, href: "#", label: "Tidewater" }}
      home="#"
      links={[
        { name: "Research", href: "#", current: true },
        { name: "People", href: "#" },
        { name: "Blog", href: "#" },
      ]}
      actions={
        <>
          <Button size="small" variant="plain" href="#">
            Talk to us
          </Button>
          <Button size="small" variant="primary" href="#">
            Join waitlist
          </Button>
        </>
      }
    />
  );
}
