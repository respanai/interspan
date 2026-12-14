import { Figures } from "interspan/react";

export default function FiguresBasic() {
  return (
    <Figures
      items={[
        { value: "1.2K", name: "Requests" },
        { value: "99.9%", name: "Uptime" },
        { value: "12 ms", name: "Median time" },
        { value: "$40", name: "Monthly cost" },
      ]}
    />
  );
}
