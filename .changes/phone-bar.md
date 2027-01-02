minor

One top bar and one margin on a phone

- Page with `phoneHeader="title"`: on a phone the title's row is as high as the head of an inspector over it, 45 px with the title in the heading size, and the page's margins are the inspector's 16 px. A thread that opens over a chat, and leaves it, moves nothing.
- Heading: a last icon button ends on the page's edge, as those of PageActions do.
- Inspector: `--interspan-inspector-margin` is the edge its text starts and ends on, for what fills a panel by itself.
- AgentWorkspace, ChatWorkspace: an inspector that closes on touch no longer gives the focus back to a field, which raised the keyboard.
- Rows: on a phone the unread mark stands in the middle of the page's margin, whatever its width.
- The same in `@interspan/solid`.
