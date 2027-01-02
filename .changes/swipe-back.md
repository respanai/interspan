minor

A swipe goes back

- Page with `phoneHeader="title"`: on a phone a swipe toward the end goes back from a page whose Heading has `back`, over the page it goes to, and closes a panel. Everywhere else it still opens the menu.
- No arrow shows there on a phone, in a Heading, a ProfileHeader or an Inspector. It is still read out, and a keyboard shows it.
- `data-way-back` around a control of your own does the same, with the address it leads to as its value.
- The same in `@interspan/solid`.
