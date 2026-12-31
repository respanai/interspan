import { ThemePicker } from "interspan/pages";

export default function ThemePickerBasic() {
  return (
    <ThemePicker
      items={[
        { theme: "cat", name: "Cat" },
        { theme: "ribbon", name: "Ribbon" },
        { theme: "critters", name: "Critters", toEarn: "All challenges" },
        { theme: "otter", name: "Sea otter", toEarn: "Longest run" },
      ]}
    />
  );
}
