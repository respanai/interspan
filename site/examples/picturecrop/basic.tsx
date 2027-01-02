"use client";
import { PictureCrop, Row } from "interspan/pages";

export default function PictureCropBasic() {
  return (
    <Row>
      <PictureCrop label="Cover picture" src="/sample.jpg" onChange={() => {}} />
    </Row>
  );
}
