patch

On a phone a swipe sideways opens and closes the menu, and nothing else

- Page `phoneHeader="title"`: with the menu open, a swipe toward the end holds still. Before, the browser took it and could go back a page.
- A swipe over a dialog or a panel that covers the page moves nothing under it. What scrolls or is swiped itself keeps its own.
- The same in `@interspan/solid`.
