import { Text } from "interspan/pages";
import { Doc, Example, Part, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "Messages in a row from one speaker, named once.";
export const metadata = docMetadata("MessageRun", LEAD, "/pages/message-run/");

export default function Page() {
  return <Doc path="/pages/message-run/" name="MessageRun" lead={LEAD}>
    <Section name="Grouped messages"><Example name="messagerun/basic" /></Section>
    <Section name="When it was"><Text>A phone has no room for a time on each message. Say it in the middle once a day begins or the talk picks up again.</Text><Example name="messagerun/stamps" /></Section>
    <Section name="Who it is"><Example name="messagerun/preview" /></Section>
    <Section name="Honors"><Example name="messagerun/honors" /></Section>
    <Section name="A thread"><Example name="messagerun/thread" /></Section>
    <Section name="A reply"><Text>The quote stands over the name, so a message with one starts a run of its own. While the reply is written, the same quote is the first line of the PromptBox.</Text><Example name="messagerun/quote" /></Section>
    <Section name="A mention"><Text>A message that names the reader, or everyone they are among, is found at a glance. Give it a run of its own.</Text><Example name="messagerun/mentioned" /></Section>
    <Section name="Reactions"><Text>Give EmojiPicker the groups your app supports. Pass quick reactions and the current person’s selections. Choosing the same reaction twice leaves it selected.</Text><Example name="messagerun/reactions" /></Section>
    <Section name="Who reacted"><Text>Rest a finger on a reaction, or right-click it. A short press still gives or takes back your own.</Text><Example name="messagerun/who-reacted" /></Section>
    <Section name="Long press"><Text>On touch, give the message one Menu with longPress. Its button steps out of sight, and a finger that rests on the message opens the menu from the window’s foot. Put Copy text in it: a resting finger no longer selects words.</Text><Example name="messagerun/long-press" /></Section>
    <Section name="Identity"><Text>Keep the displayed author separate from the avatar identity. A turn labelled “You” still uses the person’s name or email for its initials. Put agent and model information in the quiet tag.</Text></Section>
    <Section name="Props"><Props
        of="MessageRun"
        rows={[
          ["role", "user, assistant or system."],
          ["author", "Displayed speaker label."],
          ["authorIcon", "Show an agent logo in place of the name. The name stays available on hover and to screen readers."],
          ["identity", "Actual person or agent name for the avatar. Defaults to author."],
          ["variant", "Use plain for incoming conversation and bubble for the signed-in person’s messages: the same parts, mirrored to the end of the line, with a filled body."],
          ["hideAvatar", "Remove the avatar column. The author and optional link stay visible."],
          ["hideSender", "Hide the avatar, author and tag. Assistive technology can still read the author."],
          ["quote", "What it answers, a MessageQuote, over the name and joined to the picture"],
          ["meta", "A timestamp, an Award or other short context."],
          ["tag", "Agent or model label. No colored pill."],
          ["actions", "Controls appear on hover and keyboard focus. On touch screens they stay visible. An icon menu gains a fill on interaction."],
          ["authorHref", "Where the speaker’s name leads"],
          ["avatarSrc", "The speaker’s picture"],
          ["avatarDecoration", "Something earned, hung over the picture’s edge: { art, tier }, as on an Avatar"],
          ["authorPreview", "More on who speaks, a ProfileCard. It opens on a press on the picture, the name or the marks. authorHref then opens in a new tab only"],
          ["mentioned", "It names the reader: a blue wash with a rule at its start"],
          ["dimmed", "Sets it back, for a message that is not sent yet"],
          ["children", "MessageRunItems, one for each message"],
        ]}
      /></Section>
    <Section name="MessageRunItem">
        <Props
          of="MessageRunItem"
          rows={[
            ["children", "One message, attachment or tool call"],
            ["actions", "Controls on the message, shown on hover and focus, always on touch"],
            ["floatingActions", "Under a pointer the message’s whole line fills and its buttons show on that line, past the end of the column: one place for every message, over no words. Without room there, they stand before a bubble or at the end of a line. On touch it stands beside the message’s first line, so give it one mark: a Menu with its reactions and the rest, or with longPress none."],
            ["thread", "The MessageThread that hangs from it"],
            ["comments", "What people say about it: a function that hears whether they stand beside the message or under it. See ChatWorkspace."],
            ["reactions", "MessageReactions, on the footer’s line"],
            ["meta", "A time, or other short context"],
            ["media", "Its pictures and videos, a MessageMedia, over the words and outside the bubble"],
            ["plain", "No bubble, for an attachment or a card"],
          ]}
        />
        <Part name="MessageThread">
          <Props
            of="MessageThread"
            rows={[
              ["count", "How many replies it has"],
              ["of", "replies, or comments on a message to an agent"],
              ["last", "The newest reply: author, avatarSrc, excerpt and meta, a time"],
              ["status", "Resolved, Unread, or both: label, tone and mark"],
              ["quiet", "Nothing in it waits for anyone, as in a resolved thread: it steps back"],
              ["onOpen", "Opens the thread"],
            ]}
          />
        </Part>
        <Part name="MessageQuote">
          <Props
            of="MessageQuote"
            rows={[
              ["author", "Who wrote it"],
              ["avatarSrc", "Their picture"],
              ["kind", "person, agent or system"],
              ["excerpt", "Its first words, cut to one line"],
              ["cancel", "A button that ends the reply, in a PromptBox"],
              ["onOpen", "Goes to the original"],
            ]}
          />
        </Part>
        <Part name="MessageStamp">
          <Props of="MessageStamp" rows={[["children", "A day, or a day and a time, in a time element"]]} />
        </Part>
        <Part name="MessageReaction">
          <Props
            of="MessageReaction"
            rows={[
              ["emoji", "The emoji"],
              ["disabled", "Your own can’t be given or taken back"],
              ["onShowPeople", "Opens who reacted: on a resting finger, a right click or the menu key, and with disabled on a press"],
              ["onChange", "Runs with whether it is now yours"],
            ]}
          />
        </Part>
      </Section>
      <Source name="message-run" />
  </Doc>;
}
