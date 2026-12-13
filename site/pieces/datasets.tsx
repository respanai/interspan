import { Breadcrumb, Rows, Stack } from "interspan/pages";

export default function Datasets() {
  return (
    <Stack gap={24}>
      <Breadcrumb
        items={[
          { name: "Projects", href: "/blocks/" },
          { name: "Loading dock", href: "/blocks/" },
          { name: "Datasets", href: "/blocks/" },
        ]}
      />
      <Rows
        items={[
          { href: "/blocks/", title: "Trucks at bay 3", trail: "412 clips" },
          { href: "/blocks/", title: "Night shift", trail: "1,240 clips" },
          { href: "/blocks/", title: "Forklifts near people", trail: "86 clips" },
        ]}
      />
    </Stack>
  );
}
