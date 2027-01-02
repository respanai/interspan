import { Award, MessageRun, MessageRunItem } from "interspan/pages";

export default function AwardStreak() {
  return (
    <MessageRun
      role="user"
      author="Maya Patel"
      meta="2d ago"
      authorMarks={
        <>
          <Award art="podium" name="Top three" count={1} />
          <Award art="calendar" name="Ship day" count={3} />
          <Award art="flame" name="Streak" count={7} showCount />
        </>
      }
    >
      <MessageRunItem>The new cover is ready to look at.</MessageRunItem>
    </MessageRun>
  );
}
