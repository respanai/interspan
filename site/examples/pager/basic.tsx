import { Pager } from "interspan/pages";

export default function PagerBasic() {
  return <Pager previous={{ href: "/docs/introduction/", title: "Introduction" }} next={{ href: "/docs/configuration/", title: "Configuration" }} />;
}
