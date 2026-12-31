import { ThemePicker } from "interspan/pages";

export default function ThemePickerBasic() {
  return (
    <ThemePicker
      items={[
        { theme: "cat", name: "Cat" },
        { theme: "ribbon", name: "Ribbon" },
        { theme: "critters", name: "Critters" },
        { theme: "otter", name: "Sea otter" },
      ]}
    />
  );
}
