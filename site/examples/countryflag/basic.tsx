import { CountryFlag, Row, Text } from "interspan/pages";

const PLACES = [["us", "New York"], ["in", "Bengaluru"], ["cn", "Shanghai"]] as const;

export default function CountryFlagBasic() {
  return (
    <Row gap={24}>
      {PLACES.map(([country, city]) => (
        <Text key={city}>{city} <CountryFlag country={country} label={city} /></Text>
      ))}
    </Row>
  );
}
