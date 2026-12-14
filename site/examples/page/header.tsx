import { Button, Header, Text } from "interspan/react";

export default function PageHeader() {
  return (
    <Header
      brand={{ logo: <Text as="span" size="heading">Tidewater</Text>, href: "/", label: "Tidewater" }}
      home="/"
      links={[
        { name: "Research", href: "/research/", current: true },
        { name: "People", href: "/people/" },
        { name: "Blog", href: "/blog/" },
      ]}
      actions={
        <>
          <Button size="small" variant="plain" href="/contact/">
            Talk to us
          </Button>
          <Button size="small" variant="primary" href="/waitlist/">
            Join waitlist
          </Button>
        </>
      }
    />
  );
}
