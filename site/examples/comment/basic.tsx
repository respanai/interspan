import { Button, Comment, Row } from "interspan/pages";

export default function CommentBasic() {
  return (
    <Comment
      author="Maya Patel"
      avatar={{}}
      meta="2 hours ago"
      badge={{ tone: "warning", label: "Open" }}
      quote="No results found"
      replies={[{ id: "1", author: "Sam Lee", avatar: {}, meta: "1 hour ago", body: "Added the search terms to the title." }]}
      actions={
        <Row gap={8}>
          <Button size="small" variant="secondary">Reply</Button>
          <Button size="small" variant="plain">Resolve</Button>
        </Row>
      }
    >
      Say what was searched for, and offer a way out.
    </Comment>
  );
}
