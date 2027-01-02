minor

A message's actions stand on its own line

- MessageRun: under a pointer the whole line of a message with `floatingActions` fills, from edge to edge of what it scrolls in.
- MessageRun: its actions stand on that line, past the end of the column, at one place for every message. They no longer hang over the message before.
- MessageRun: without room there, they stand before a bubble, or at the end of a line that leaves them room, over no words.
- The same in `@interspan/solid`.
- MessageReaction: a reaction moves nothing. It is as tall as the line under a message, and where there is no such line it stands in the gap to the next message, which keeps room for it.
