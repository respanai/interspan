"use client";
import { useState } from "react";
import { Stack, Switch, Text } from "interspan/pages";

export default function SwitchBasic() {
  const [isYearly, setIsYearly] = useState(true);
  return (
    <Stack gap={8}>
      <Switch label="Billed yearly" checked={isYearly} onChange={setIsYearly} />
      <Text size="body" tone="secondary">
        {isYearly ? "$16 a month, billed $192 a year" : "$20 a month"}
      </Text>
    </Stack>
  );
}
