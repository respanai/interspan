import { Pager } from "interspan/pages";

export default function PagerBasic() {
  return <Pager previous={{ href: "#", title: "Introduction" }} next={{ href: "#", title: "Configuration" }} />;
}
