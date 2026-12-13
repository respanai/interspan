import { CallToAction, Prose } from "interspan/pages";

export default function CallToActionBasic() {
  return (
    <Prose>
      <p>The last paragraph of a post, as it comes from a CMS.</p>
      <CallToAction text="One line that leads to the action." action="Button" href="/start/" />
    </Prose>
  );
}
