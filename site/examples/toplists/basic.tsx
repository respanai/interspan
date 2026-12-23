import { TopLists } from "interspan/charts";

export default function TopListsBasic() {
  return (
    <TopLists
      lists={[
        {
          label: "Gateway and provider",
          items: [
            { name: "Rate limited", value: "41.2%", href: "#rate-limited", help: "The provider refused more requests a minute." },
            { name: "Timed out", value: "12.1%", href: "#timed-out" },
            { name: "Provider error", value: "8.4%", href: "#provider-error" },
            { name: "Overloaded", value: "3.0%", href: "#overloaded" },
          ],
        },
        {
          label: "Customer’s own",
          items: [
            { name: "Bad request", value: "22.6%", href: "#bad-request" },
            { name: "Out of credits", value: "9.7%", href: "#out-of-credits" },
          ],
        },
        { label: "Not a failure", items: [{ name: "Hung up", value: "3.0%", help: "The caller left before the answer ended." }] },
      ]}
    />
  );
}
