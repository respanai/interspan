import { Amount, Text } from "interspan/pages";

export default function AmountSentence() {
  return (
    <Text size="body">
      Atlas spent <Amount value={4204.5} format="money" /> on <Amount value={48_213} /> requests, and Harbor{" "}
      <Amount value={18_330} format={{ money: "EUR" }} />.
    </Text>
  );
}
