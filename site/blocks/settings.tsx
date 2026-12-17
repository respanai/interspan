"use client";
import { useState } from "react";
import {
  Button,
  Checkbox,
  Dialog,
  Field,
  Heading,
  Page,
  RadioGroup,
  Row,
  Section,
  Segmented,
  Select,
  Slider,
  Stack,
  Table,
  Text,
} from "interspan/pages";
import { Meter } from "interspan/charts";

const NAV = [
  {
    name: "Workspace",
    items: [
      { name: "General", href: "#general" },
      { name: "Members", href: "#members" },
      { name: "Keys", href: "#keys" },
    ],
  },
  {
    name: "Account",
    items: [
      { name: "Billing", href: "#billing" },
      { name: "Usage", href: "#usage" },
    ],
  },
];

const MEMBERS = [
  { name: "Alex Chen", email: "alex@tidewater.dev", role: "Owner" },
  { name: "Maya Patel", email: "maya@tidewater.dev", role: "Member" },
  { name: "Sam Ortiz", email: "sam@tidewater.dev", role: "Member" },
];

const money = (n: number) => `$${n.toLocaleString("en-US")}`;

/** Workspace settings: each group named in the first column, its controls in the rest, and a dialog that asks before deleting. */
export default function Settings() {
  const [name, setName] = useState("Tidewater Lab");
  const [saved, setSaved] = useState("Tidewater Lab");
  const [region, setRegion] = useState("us-west");
  const [retention, setRetention] = useState("30");
  const [limit, setLimit] = useState(4000);
  const [digest, setDigest] = useState("weekly");
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  return (
    <Page
      brand={{
        logo: (
          <Text as="span" size="heading">
            Tidewater
          </Text>
        ),
        href: "#general",
        label: "Tidewater",
      }}
      home="#general"
      nav={{ groups: NAV, current: "#general" }}
      layout="app"
    >
      <Heading title="General" />
      <Section name="Workspace">
        <Stack gap={24}>
          <Row>
            <Field label="Name" name="name" value={name} onChange={setName} />
            <Button disabled={name === saved} onClick={() => setSaved(name)}>
              Save
            </Button>
          </Row>
          <Select
            label="Region"
            name="region"
            value={region}
            onChange={setRegion}
            options={[
              { value: "us-west", label: "US West" },
              { value: "us-east", label: "US East" },
              { value: "eu", label: "Europe" },
            ]}
          />
        </Stack>
      </Section>
      <Section name="Members">
        <Stack gap={16}>
          <Table
            columns={[{ name: "Member" }, { name: "Role" }, { name: "", align: "end" }]}
            rows={MEMBERS.map((m) => [
              <>
                {m.name}{" "}
                <Text as="span" size="label" tone="tertiary">
                  {m.email}
                </Text>
              </>,
              m.role,
              m.role === "Owner" ? "" : <Button variant="plain">Remove</Button>,
            ])}
          />
          <Row>
            <Button>Invite</Button>
          </Row>
        </Stack>
      </Section>
      <Section name="Footage">
        <Stack gap={24}>
          <RadioGroup
            label="Keep clips for"
            name="retention"
            value={retention}
            onChange={setRetention}
            options={[
              { value: "7", label: "7 days" },
              { value: "30", label: "30 days" },
              { value: "365", label: "A year" },
            ]}
          />
          <Stack gap={4}>
            <Checkbox label="Blur faces before anyone reviews a clip" name="blur" defaultChecked />
            <Checkbox label="Train on this workspace's clips" name="train" disabled />
          </Stack>
        </Stack>
      </Section>
      <Section name="Email">
        <Stack gap={16}>
          <Text size="label" tone="secondary">
            Summary
          </Text>
          <Row>
            <Segmented
              label="Summary"
              value={digest}
              onChange={setDigest}
              options={[
                { value: "off", label: "Off" },
                { value: "daily", label: "Daily" },
                { value: "weekly", label: "Weekly" },
              ]}
            />
          </Row>
        </Stack>
      </Section>
      <Section name="Spending">
        <Stack gap={40}>
          <Meter label="This month" value={2610} max={limit} format="money" />
          <Slider
            label={`Monthly limit, ${money(limit)}`}
            min={1000}
            max={10000}
            step={500}
            value={limit}
            onChange={setLimit}
          />
        </Stack>
      </Section>
      <Section name="Delete">
        <Stack gap={16}>
          <Text size="body" tone="secondary">
            Deletes every stream, clip and label. It cannot be undone.
          </Text>
          <Row>
            <Button onClick={() => setIsDeleteOpen(true)}>Delete workspace</Button>
          </Row>
        </Stack>
      </Section>
      <Dialog
        kind="confirm"
        open={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Delete Tidewater Lab?"
        consequence="Every stream, clip and label goes with it."
        confirmLabel="Delete"
        tone="danger"
        onConfirm={() => {}}
      />
    </Page>
  );
}
