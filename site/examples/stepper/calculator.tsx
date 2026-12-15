"use client";
import { useState } from "react";
import { Row, Segmented, Stepper } from "interspan/pages";

export default function StepperCalculator() {
  const [streams, setStreams] = useState(4);
  const [questions, setQuestions] = useState(12);
  const [rate, setRate] = useState("1");
  return (
    <Row gap={24} align="end">
      <Stepper label="Streams" value={streams} onChange={setStreams} min={1} max={500} />
      <Stepper label="Questions" value={questions} onChange={setQuestions} min={1} max={64} unit="each" />
      <Segmented
        label="Frames a second"
        value={rate}
        onChange={setRate}
        options={[
          { value: "1", label: "1 fps" },
          { value: "5", label: "5 fps" },
          { value: "30", label: "30 fps" },
        ]}
      />
    </Row>
  );
}
