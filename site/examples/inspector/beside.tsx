"use client";
import { useState } from "react";
import { Button, Inspector, InspectorSection, Properties, Table, type BadgeTone } from "interspan/pages";

type Payment = { id: string; customer: string; amount: string; state: string; tone: BadgeTone; when: string; card: string };

const payments: Payment[] = [
  { id: "pay_1042", customer: "Acme", amount: "$412.40", state: "Failed", tone: "error", when: "Dec 22, 09:14", card: "Visa 4242" },
  { id: "pay_1041", customer: "Globex", amount: "$38.12", state: "Paid", tone: "success", when: "Dec 21, 17:02", card: "Mastercard 5100" },
  { id: "pay_1040", customer: "Initech", amount: "$1,204.00", state: "Paid", tone: "success", when: "Dec 21, 11:40", card: "Visa 1881" },
];

export default function InspectorBeside() {
  const [at, setAt] = useState<number | null>(null);
  const payment = at === null ? undefined : payments[at];
  return (
    <>
      <Table
        columns={[{ name: "Customer" }, { name: "State", tone: "secondary" }, { name: "Amount", align: "end" }]}
        rows={payments.map((p, i) => ({ id: p.id, label: p.customer, cells: [p.customer, p.state, p.amount], current: i === at, onOpen: () => setAt(i) }))}
      />
      <Inspector
        open={payment !== undefined}
        beside
        title={payment ? `${payment.customer}, ${payment.amount}` : ""}
        status={payment && { label: payment.state, tone: payment.tone }}
        description={payment?.when}
        onPrevious={at ? () => setAt(at - 1) : undefined}
        onNext={at !== null && at < payments.length - 1 ? () => setAt(at + 1) : undefined}
        onClose={() => setAt(null)}
        actions={
          <>
            <Button size="small" variant="primary">
              Charge again
            </Button>
            <Button size="small" variant="plain">
              Open customer
            </Button>
          </>
        }
      >
        {payment ? (
          <InspectorSection name="Payment">
            <Properties
              items={[
                { name: "ID", value: payment.id },
                { name: "Card", value: payment.card },
                { name: "Amount", value: payment.amount, strong: true },
              ]}
            />
          </InspectorSection>
        ) : null}
      </Inspector>
    </>
  );
}
