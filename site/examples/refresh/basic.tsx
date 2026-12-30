"use client";
import { Heading, Refresh } from "interspan/pages";
import { useState } from "react";

const NOW = Date.now();

export default function RefreshBasic() {
  const [updated, setUpdated] = useState(NOW - 3 * 3_600_000);
  const [since, setSince] = useState<number>();
  const refresh = () => {
    setSince(Date.now());
    setTimeout(() => {
      setSince(undefined);
      setUpdated(Date.now());
    }, 4000);
  };
  const run = since === undefined ? {} : ({ state: "running", since } as const);
  return <Heading title="Payments" size="heading" actions={<Refresh source="Stripe" updated={updated} onRefresh={refresh} {...run} />} />;
}
