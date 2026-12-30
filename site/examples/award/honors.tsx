import { Award, Row, Stack, Text } from "interspan/pages";

export default function AwardHonors() {
  return (
    <Stack gap={40}>
      <Row gap={24}>
        <Award tier="honor" art="honorGoat" name="GOAT" count={1} size="large" description="Best of all time" />
        <Award tier="honor" art="honorTen" name="10x engineer" count={3} size="large" description="Ten times a typical month" />
        <Award tier="honor" art="honorCrown" name="Top eng of the quarter" count={1} size="large" description="First over three months" />
        <Award tier="honor" art="honorOne" name="Top eng of the month" count={0} size="large" description="First in a month" />
      </Row>
      <Stack gap={24}>
        <Text size="body">
          Maya Patel <Award tier="honor" art="honorCrown" name="Top eng of the quarter" count={2} />
        </Text>
        <Text size="body">
          Alex Chen <Award tier="honor" art="honorGoat" name="GOAT" count={1} /> <Award tier="honor" art="honorOne" name="Top eng of the month" count={4} />
        </Text>
        <Text size="body">
          Sam Rivera <Award tier="honor" art="honorTen" name="10x engineer" count={0} />
        </Text>
      </Stack>
    </Stack>
  );
}
