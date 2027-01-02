# Changelog

Semantic versions. Before 1.0, a minor can break.

## 0.238.0 (2027-01-02)

PresenceMap shows one thing

- PresenceMap shows when someone was active and leaves the rest gray: a stretch is its start and end, without `presence`.
- A stretch fades in and out at its ends.

## 0.237.2 (2027-01-02)

- Bracket: with two or three rounds and whoever won over the final, it ends after its last match, with no empty place under it.

## 0.237.1 (2027-01-02)

Sunday has its name on a heatmap

- Heatmap: Sunday is named beside its line, with Monday, Wednesday and Friday.
- The same in `@interspan/solid`.

## 0.237.0 (2027-01-02)

A bracket in two halves, to pick in

- Bracket: two halves meet at the final in the middle, half as high as before, with whoever won large over it (`champion`). Narrow, the rounds still follow each other.
- Bracket: who someone said goes on (`pick`) is marked right or wrong, `guess` shows a match that is not drawn yet as they see it, and `note` says what is special about one.
- Bracket: `onPick` makes every line a button, to fill it in.

## 0.236.1 (2027-01-02)

PresenceMap and Heatmap share one width

- PresenceMap starts where the cells of a Heatmap do and ends where its year does, so an hour stands under the same hour.

## 0.236.0 (2027-01-02)

A week of hours as wide as a year

- Heatmap: hours fill their width with cells wider than tall, as far as a year of days goes, so both end at the same edge. Every line on a page is still as tall.
- The same in `@interspan/solid`.

## 0.235.0 (2027-01-02)

Heatmaps with squares of one size

- Heatmap: every one on a page has squares of the same size, a year of days and a week of hours alike. Before, each one's own width decided. Hours no longer grow wider than tall: in a wide box they end where their squares do.
- The same in `@interspan/solid`.

## 0.234.0 (2027-01-02)

A knockout, drawn

- Bracket: who met whom, who went on and the way to the final, with the reader's own way in blue.
- The same in `@interspan/solid`.
- The tail of a p, g, y, j or q is never cut or left undrawn where words end in dots: a chart's labels and keys, names, links, buttons, menus, breadcrumbs, an app's name and account, lists and titles. Safari left it out when it painted a part of the page again. No line is taller.
- `--interspan-size-ink`: the room such words need, for a rule of your own that cuts words.

## 0.233.1 (2027-01-02)

A tap on a message's words leaves its reactions alone

- MessageReaction: on touch, the room it has for a finger ends at the words above and below it. A tap on the last line of a message no longer adds or removes the reaction under it.
- The same in `@interspan/solid`.

## 0.233.0 (2027-01-02)

A swipe goes back

- MessageThread: `quiet` lets a thread that waits for nobody step back, and a `status` takes a `mark`. So do the `status` of Inspector and the `badge` of Rows, Tiles and Comment.
- Inspector: `mark` shows how a thing stands before its title, and the head keeps its height.
- PromptBox: `closed` stands in place of the box while nobody can write there, at its height.
- A new status icon, `circle-check-filled`.
- Page with `phoneHeader="title"`: on a phone a swipe toward the end goes back from a page whose Heading has `back`, over the page it goes to, and closes a panel. Everywhere else it still opens the menu.
- No arrow shows there on a phone, in a Heading, a ProfileHeader or an Inspector. It is still read out, and a keyboard shows it.
- `data-way-back` around a control of your own does the same, with the address it leads to as its value.
- The same in `@interspan/solid`.

## 0.232.0 (2027-01-02)

Changed lines that line up

- DiffStat: `total` writes the sum first, in a column of its own, so total, plus, minus and squares stand on one line each down a list. Under a row's name on a phone they start on those lines.
- Table: a column with `hideName` and an `icon` shows the icon alone. Its name is read out and comes up in a tooltip.
- The same in `@interspan/solid`.

## 0.231.0 (2027-01-02)

Two people side by side

- RadarChart: `against`, someone else's shape in place of the dashed hexagon.
- Versus: the same things measured of two people, their bars meeting in the middle.
- NextLevel: where a level stands, the next one, and what takes it there.
- The same in `@interspan/solid`.

## 0.230.0 (2027-01-02)

When someone is at work

- Rows: where a limit stands under the title, its bar comes first, so all bars start on the titles' edge. A row without a limit is as high as the others.
- MessageReaction: `onShowPeople` opens who reacted, on a resting finger, a right click or the menu key. A short press still gives or takes back your own. With `disabled`, a press opens it too.
- Inspector: `views` on a sheet. With `foot`, every view has the height of the tallest, so the names stay under the finger.
- Tabs: a tab can have an `icon` in place of its name, and the open tab is scrolled into view.
- PresenceMap, from `interspan/charts`: a line for each day, midnight to midnight, with when someone was active or away to the minute.
- The same in `@interspan/solid`.

## 0.229.1 (2027-01-02)

Messages in a panel don't slide sideways

- MessageRun: on a phone the area that answers a long press ends with the margin beside the message, so a panel with a narrower margin than the page's no longer slides sideways.
- Table: in a message on a phone it ends where its bubble or its panel does.
- The same in `@interspan/solid`.

## 0.229.0 (2027-01-02)

One top bar and one margin on a phone

- Page with `phoneHeader="title"`: on a phone the title's row is as high as the head of an inspector over it, 45 px with the title in the heading size, and the page's margins are the inspector's 16 px. A thread that opens over a chat, and leaves it, moves nothing.
- Heading: a last icon button ends on the page's edge, as those of PageActions do.
- Inspector: `--interspan-inspector-margin` is the edge its text starts and ends on, for what fills a panel by itself.
- AgentWorkspace, ChatWorkspace: an inspector that closes on touch no longer gives the focus back to a field, which raised the keyboard.
- Rows: on a phone the unread mark stands in the middle of the page's margin, whatever its width.
- The same in `@interspan/solid`.

## 0.228.0 (2027-01-02)

Calendars that scroll on

- YearCalendar: with `onYear` the years scroll on without an end, each under its name, on a laptop too. Give it an AppFrame with `fit="window"`.
- MonthCalendar: on a phone, `onMonth` lets the weeks scroll on without an end, where it turned one month at a time.
- Both: `returns`, counted up, brings the month or year back into place, as Today does.
- MonthCalendar: on a phone, a day's words go on under a person's picture, so OOO stays in one piece.
- MonthCalendar and YearCalendar: a week runs Monday to Sunday.
- AppFrame: `fit="window"` holds under 1100 px too, not only on a phone.
- The same in `@interspan/solid`.

## 0.227.0 (2027-01-02)

A profile's picture says whether someone is here

- ProfileHeader: `presence`, the same dot that Avatar has.
- The same in `@interspan/solid`.
- A row under a finger fills at once, and stays filled while its sheet is open: the same box and the same color as under a pointer.
- Rows of a sidebar and of its menu on a phone fill from edge to edge under a pointer too. Nested rows share the outer rows' edges.
- The same for group names, `Rows`, tables with a `menu`, `ContextMenu` and messages.
- `Tiles` items take `menu`: a right click opens it, and a long press on a phone.

## 0.226.0 (2027-01-02)

Weeks start on Monday

- Page `update`: a pixel pickaxe breaks a block for its gem, in place of the rocket.
- Heatmap: Monday is the top row of a year and of a week's hours. An hour's `weekday` is still 0 for Sunday, as `getDay()` counts.
- Field with `type="date"` and the date range of Picker: a month's weeks run Monday to Sunday, and Home and End go there.
- The same in `@interspan/solid`.

## 0.225.0 (2027-01-02)

A person on an org chart opens their card

- OrgChart: a person in a PressCard, without an `href`, is one thing to press: the picture, the name and the role. The name is underlined under the pointer and while the card is open.
- Avatar: with a `place`, a line under the name is under all of it.
- PressCard: after Escape, the keyboard is back on what opened the card.
- PromptBox, Menu, Picker, Popover, EmojiPicker: with a phone's keyboard up, a press on a button, in a menu or beside an open one leaves the keyboard where it is. It used to go, and the box with its buttons dropped from under the finger.
- The same in `@interspan/solid`.

## 0.224.0 (2027-01-02)

A sidebar that closes by its edge

- Page: `sidebar`, `{ open, onOpenChange }`, for header side. From 1100 px a handle stands at the sidebar's edge and closes it, then opens it again from the window's edge. Under a pointer it turns into an arrow, and nothing on the page moves.
- The same in `@interspan/solid`.

## 0.223.0 (2027-01-02)

One week as a line of days

- CountryFlag: a country's flag, all drawn in one set with a hairline around them, so they look the same on every device. China, India and the United States.
- Avatar: `place` puts one after the name.
- Heatmap: `by="week"` draws the week of the latest row, Monday to Sunday in one line, for a place with no room for a year.
- The same in `@interspan/solid`.

## 0.222.0 (2027-01-02)

A sidebar's main action is calmer

- Page: the one primary action of a sidebar stands a step lighter than the sidebar inside a line, in place of a full fill of ink. Its key is a plain letter with no cap.
- Page with `phoneHeader="title"`: the action at the foot of the open menu has the same look in place of blue, and takes the width the search and the picture leave.
- The same in `@interspan/solid`.

## 0.221.1 (2027-01-02)

On a phone a swipe sideways opens and closes the menu, and nothing else

- Page: a main place with `unread`, such as an inbox, no longer counts in the button to unread rows out of sight, where it would stand for as long as the inbox holds anything.
- Page `phoneHeader="title"`: with the menu open, a swipe toward the end holds still. Before, the browser took it and could go back a page.
- A swipe over a dialog or a panel that covers the page moves nothing under it. What scrolls or is swiped itself keeps its own.
- The same in `@interspan/solid`.

## 0.221.0 (2027-01-02)

A person's picture as one of the icons

- Avatar: `size="icon"` is as large as an icon, with one letter, so a column of marks that has a person in it keeps one edge.
- The same in `@interspan/solid`.

## 0.220.0 (2027-01-02)

Tags that say how a thing stands, and two more marks

- MessageRun: under a pointer the whole line of a message with `floatingActions` fills, from edge to edge of what it scrolls in.
- MessageRun: its actions stand on that line, past the end of the column, at one place for every message. They no longer hang over the message before.
- MessageRun: without room there, they stand before a bubble, or at the end of a line that leaves them room, over no words.
- MessageReaction: a reaction moves nothing. It is as tall as the line under a message, and where there is no such line it stands in the gap to the next message, which keeps room for it.
- Link: `tone` on `variant="tag"`, in the colors of a Badge, such as green for a pull request that is merged. Without it a tag stays blue.
- BrandMark: `notion` and `figma`.
- The same in `@interspan/solid`.

## 0.219.0 (2027-01-02)

Those who lead together share the first row

- OrgChart: several `people` stand in one row, each with their own people under them, and a quiet line to the right joins one to the next. On a phone each starts at the edge.
- The same in `@interspan/solid`.

## 0.218.0 (2027-01-02)

Who a person is opens on a press, in a smaller card

- ProfileCard: a person in little, 288 wide: their scene, their picture over its edge, where it leads beside it, who they are, what it is given more, and ways to reach them.
- PressCard: opens a card under a name or a picture when it is pressed, and never under a pointer that passes over. With Command or Control a link in it still opens in a new tab.
- MessageRun: `authorPreview` opens on a press too, no longer under the pointer.
- The same in `@interspan/solid`.

## 0.217.0 (2027-01-02)

A part of a page can show whose it is

- A wide Section and Heading take an `icon` before the name: a BrandMark, as tall as the letters.
- BrandMark has Linear, Gmail, Google Calendar and Claude, the last three in their own colors.
- ChatWorkspace: the conversation runs down to the message box and fades out there, where it was cut off over an empty strip. At its end the last message stands clear of the fade.
- The same in `@interspan/solid`.

## 0.216.0 (2027-01-02)

Blue tags

- Link: `variant="tag"` is blue, on a soft blue fill, in place of gray.
- Mention: blue too, and filled when it names the reader (`you`). It has no `icon` any more: remove the prop.
- The same in `@interspan/solid`.

## 0.215.0 (2027-01-02)

Comments beside a conversation

- ChatWorkspace and AgentWorkspace: `comments` keeps a column for what people say about messages, each at the height of its message. Without room they stand under it.
- MessageRunItem: `comments`, a function that hears where they stand.
- MessageThread: `of="comments"`.
- The same in `@interspan/solid`.

## 0.214.0 (2027-01-02)

Mentions as tags

- Page: the button to unread rows out of sight in a sidebar or a phone's menu is filled with the unread mark's blue and says "3 new".
- Mention: someone or a group named in a sentence, in the look of `Link variant="tag"`, in blue when it names the reader (`you`). It leads nowhere by itself, so a card around it takes the press.
- The same in `@interspan/solid`.

## 0.213.1 (2027-01-02)

A quieter owner, and faces on one line

- `AvatarStack` and the `people` of `Rows` give the owner one thin gray ring in place of the thick one. The owner still stands apart.
- In `Rows`, faces start on one line down the whole page, however long the words after them are.

## 0.213.0 (2027-01-02)

A day, a week or a month on one card

- Link: `variant="tag"` is the name of one thing inside a sentence, such as a chat or a file: on a quiet fill, on one line, cut when it is long. `icon` stands before the name, here in place of on an inline link.
- PictureCrop: the part of a picture that shows, such as a profile picture's. Drag it in its frame, and zoom with the slider, a wheel or two fingers. `onChange` gives the square to draw.
- Recap: a pixel scene, one headline and a few parts, as wide as a phone.
- RecapFigures: big numbers, each over a bar with a tick where the other one stands. RecapList: what was made, each with its mark in the color of how it stands.
- A chart of durations that steps by whole hours counts in hours, 28h in place of 1680m.
- The same in `@interspan/solid`.

## 0.212.0 (2027-01-02)

An issue's key before a title

- IssueKey: how urgent an issue is, as bars, then its key in mono.
- Rows, Command, ChatReference, Heading, Inspector and a page's nav: `issue` stands before the title. A rename leaves it out.
- WorkBoard draws an issue's key in mono.
- The same in `@interspan/solid`.

## 0.211.1 (2027-01-02)

A panel with tabs scrolls again

- Inspector with `views`, and any ScrollArea whose child is as tall as the area: content past that child scrolls. It was taken for content that fits, so it was cut off.
- The same in `@interspan/solid`.

## 0.211.0 (2027-01-02)

An inline link shows what it leads to

- Link: `icon` stands before the words of an inline link, such as a file's mark or a person's Avatar. It keeps to the first word's line and has no underline.
- The same in `@interspan/solid`.

## 0.210.0 (2027-01-02)

A long press marks the row it is for, and names it

- Page: the row a long press opened a sheet for is filled at its own height, also with pages under it, and a group's name too.
- Page: `links` take `actions`, opened when a finger rests on the row.
- Menu, Rows, Table, Page: the sheet of a long press starts with the name of what it acts on. `longPress` takes it as words, ContextMenu as `title`.
- Menu: the picked option of a choice no longer looks pressed when a sheet opens.
- ContextMenu, Table: a thumb that trembles still opens the sheet, and the phone no longer selects words or lifts a link under it.
- MessageRun: the whole line of a message answers a long press, from edge to edge, with its name, its picture and the space under it, and is filled while its sheet is open.
- The same in `@interspan/solid`.

## 0.209.0 (2027-01-02)

Unread rows are found, wherever they are in the list

- Table: the fill of a row that is pressed, under a pointer, chosen or open lies over the line above it and the one below, out to both edges. The line below stuck out under it before, and was shorter than it.
- Toaster: below 640 pixels, toasts rise above an AppFrame's foot, so the controls or the prompt there stay in view and in reach.
- Page: while unread rows are out of sight in the sidebar or the phone's menu, a small button at that edge says how many ("3 unread") and goes to the nearest. It lies over the rows and moves none.
- Page: `strong` on a page in the contents sets its name in bold ink without a badge, for one whose icon already says that it waits for you.
- Separator: `tone="unread"` draws the line and its words in the unread mark's color, for where new messages start.
- Table: a column's `icon` stands level with the other names, keeps its size in a narrow column, and the sort's arrow goes before it.
- Stat: a DiffStat in its `note` has a line of its own, from the number's edge.
- The same in `@interspan/solid`.

## 0.208.0 (2027-01-02)

A frame and a background seen together while picking

- MessageRun: `mentioned` gives a message that names the reader a blue wash with a rule at its start, from edge to edge of the column. Two in a row are one.
- Avatar, Rows and Page's account take `presence`: active, away or offline, as a dot on the picture's corner.
- A page in a sidebar takes `trail`: a word or two at the row's end, such as how long ago.
- DecorationPicker: with `other`, a picker of one part shows what the person wears on the other on every tile, so a frame is judged on their background and a background behind their frame.
- The same in `@interspan/solid`.
- `StatusMark`, `Badge`, and the status and badge of `Rows` take a `color` from the data source, such as the one chosen for a status in Linear.
- `circle-loading` turns half as fast, as a list can hold many.

## 0.207.0 (2027-01-02)

A team as a chart

- Page: the header's paper and its fade reach the window's edges, and the held title's reach a gutter past the column, so what hangs out of the column passes under them: an Avatar's decoration showed beside the bar while a profile scrolled.
- PageActions: a page's views, filters, search and buttons in a Heading's `actions`, in one order on every page. On a phone they are icons on the title's line, and the search opens a field under it.
- OrgChart: who reports to whom, joined by lines. Side by side where there is room, one list with each level set in on a phone.
- The same in `@interspan/solid`.
- Heatmap: `standard`, one number for what a strong cell holds. Each step begins at half of the next, and from it on a cell takes the bands. Without it a chart's cells are still ranked among themselves.
- Heatmap: one more color, blue between teal and purple, so a chart of light days still shows which were lighter.

## 0.206.0 (2027-01-02)

A streak keeps its number

- Page: on a phone the prompt and the messages over it rise and fall with the keyboard as one piece, and the title holds still. An iPhone used to slide the whole page up and put it back once the keyboard stood, and to leave the box in the air until the keyboard was gone.
- Page: a finger that pulls the messages down onto the box puts the keyboard away.
- Award: `showCount` puts how many right after the picture, as one thing that never parts over two lines. A streak's flame and its days.
- MessageRun: a person's name, what they wear and the time stay on one line at any width. Where it is short the name is cut, then an honor's plate.
- ProfileHeader: on a phone, in an app whose menu stands at the start of the title's row, `back` stands after the menu's button. It lay under it and could not be pressed.
- The same in `@interspan/solid`.
- Table: on a phone, the last row of a table with a column under the rest draws one line at its foot, not one under each of its cells.

## 0.205.0 (2027-01-02)

A new version that is hard to miss

- Page: `update` is a blue button with a rocket that lifts off as it comes and under a pointer. In the sidebar it stands over the account; on a phone it is in the title's row, as its word and the rocket, or the rocket alone where the title needs the room.
- The same in `@interspan/solid`.

## 0.204.0 (2027-01-02)

A person's page starts with them

- ProfileHeader: the head of a person's page as a player's card: scene, large picture, name with titles, facts, links and actions, and a line of numbers. It is the page's title.
- RadarChart: six parts of someone or something on one scale, with what is typical as the hexagon in the middle. A name can be pressed to choose it, and what is not measured is no corner.
- Page: in a sidebar and in a menu, a group's buttons, a row's menu, its unread mark and a folder's share one middle, on every screen and with a mouse or a finger. Words such as a tag end on that column's edge.
- With a mouse, a row's badge and its menu take turns there. A row inside another no longer shows the menu of the one over it.
- A name in a phone's menu keeps the tail of its p, g and y in Safari when the rows over it fold.
- ChatWorkspace, AgentWorkspace: on a phone, focus on a tab past the edge slid the title and the tabs 8px to the left. Now only the row of tabs moves.
- Avatar, ProfileBanner and DecorationPicker: the decoration `daylight`. Sun and moon take turns over the hills round a face, and a sunrise over a valley is its background.
- Award: the honor pictures `honorCup`, a cup with a star, and `honorStar`, a star with wings.
- Page `phoneHeader="title"`: the menu's button stands before the page's title, and before the logo on a tablet.
- A swipe toward the end, from anywhere on the page, draws the menu in under the finger, and a swipe back closes it. What scrolls sideways or is swiped itself keeps its own; `data-swipes="both"` says so of a row that swipes both ways.
- The menu comes in from the start, as tall as the window on a phone, with the logo at its head.
- Header: `menuSide` puts the menu's button, and the side its menu comes from, at the start.
- Header: Safari no longer cuts the mark on the menu's button that says something waits.
- Page phoneHeader="title": on a phone the main action leaves the title's row for the foot of the open menu, in blue, where it holds while the places scroll under it. The search stands across from it, with the picture of an account that has an `href`, which leads there. A press on the action closes the menu.
- The same in `@interspan/solid`.
- Heatmap: `year` shows a calendar year in place of the last one.
- Heatmap: a year with no room scrolls sideways to its first months, in place of leaving them out.
- On a phone a drag across a Heatmap only scrolls, and a tap shows a cell's numbers until the next touch. It no longer calls `onSelect`, which a mouse and Enter still do.
- Charts: a long press no longer marks their words.

## 0.203.0 (2027-01-02)

Your picture and name open your own page

- Page `account` takes `href`: the picture and name at the sidebar's foot lead there, and the arrow beside them opens the menu. In a phone's menu they are the account's first row, in place of a name that did nothing.
- The same in `@interspan/solid`.
- Page: with layout="screen" the work fades in when a screen opens and when what it waited for arrives, as it did with layout="app".
- Page: `waiting` keeps a first load out of sight until it is whole, then shows it at once.
- `Command` items take a `status`: how each one stands, as a mark before its icon, the same mark `Rows` lead with.
- `Heading` takes an `avatar` before the title, for a page about a person.

## 0.202.0 (2027-01-02)

A main place says how much is new there

- Avatar: with a `description`, `marks` stand on the name's line with the description under them, as in a table's row on a phone. Before they stood beside both lines.
- AvatarStack and the `people` of Rows: a person takes a `role`. The owner has a strong ring and stands apart, an editor the plain one, a viewer is faint with a dashed one. The role is said after the name.
- Rows after marks: a part's mark stands right under the icon its row's title starts with, and its own title under its row's title, so a part brings one new line down the page.
- Rows: a status mark stands level with its title also where `kind` is a bare icon. It stood 2 to 3 low.
- Rows: the `name` of a link shows on hover too, and two links may carry the same label when their names differ.
- Page, Header: a link in `links` takes `unread`, a count. In a sidebar or a menu its name is bold, and the count and the unread mark end the row, in the column of the other rows' marks.
- The same in `@interspan/solid`.
- ContextMenu and Table: a finger that lifts after a long press no longer picks what the sheet has under it. The same in `@interspan/solid`.

## 0.201.0 (2027-01-02)

A calendar for a thumb

- MonthCalendar on a phone: titles in the days instead of icons, one letter per weekday and no lines between the days.
- MonthCalendar: `onMonth` lets a finger turn to the month before or after on a phone, and `onDay` opens the day that was tapped.
- MonthCalendar: a finger that rests on an event moves it, and one that rests on a day adds there.
- YearCalendar: `onYear` does the same for years, and shows all twelve months at once on a phone.
- AppFrame: `fit="window"` keeps the screen as tall as a phone's window, with its status line at the foot.
- Inspector: `foot` brings it up from the foot of a phone's window, as tall as what it holds. A drag down closes it.
- Charts by the hour and the Heatmap's week of hours say 2:00 PM in place of 14:00, and 2 PM on an axis, as Time and Picker do. A language that counts to 24 keeps 14:00.
- The same in `@interspan/solid`.

## 0.200.0 (2027-01-02)

What to know of someone, always right after their name

- `tag` on a page in the contents, a Command item, the account, a Picker option, a Checkbox, a RadioGroup option, a Comment and its replies, a MessageQuote and a MessageThread's last reply: a small tag such as OOO right after the name. The name is cut before the tag is, and no line gets taller.
- The `by` of Rows and Tiles takes the same `tag`.
- Rows: `author` names who wrote a thing at the start of the second line, with the tag after the name.
- Heading: `tag` stands right after the title and stays when a phone cuts the title, where `badges` step out.
- Avatar: at size profile the `marks` stand beside the name, no longer after the line under it.
- NameTag: the type they share. The same in `@interspan/solid`.

## 0.199.0 (2027-01-02)

What a message answers, on one line

- Table: a table wider than its room fades out on each side that holds more, over 40 pixels and in every browser, and on neither once it fits. Nothing to turn on.
- Table: beside a pinned column the other columns fade out as they pass under it, where they were cut.
- Table: the lines of a pinned column are as thick as the rest at every screen density and zoom.
- MessageRun: `quote` takes a MessageQuote and shows it over the name, outside the bubble, joined to the picture by a line. Give a message with a quote a run of its own.
- PromptBox: `quote` takes the same one with `cancel`, as the first line of the box.
- MessageQuote: one line with the picture (`avatarSrc`, `kind`), the name and the first words, at every width. The arrow and the blue edge are gone.
- The same in `@interspan/solid`.

## 0.198.0 (2027-01-02)

Threads under a channel in the sidebar

- Rows: `people` shows who is in a row as faces alone, before the trail: whose it is first, then the rest, five and a count. Their names show on hover and are read out.
- Nav: a page’s `items` stay in view from every page with `open`. In a closed group only the unread ones and the page you are on stay.
- Nav: in the menu, pages under a page with an icon start on its name, with the sidebar’s hairline beside them.
- The same in `@interspan/solid`.

## 0.197.0 (2027-01-02)

One edge for every title

- Badge, Status, StatusMark, Rows and Callout: the tone `attention`, in blue, for what waits on the person. `warning` stays for what changes or is out of reach.
- Page: the mark on a phone's menu button, for what waits in the menu, is blue too.
- Rows: `kind` puts a small mark right before the title, for what a row is, such as the agent of a chat, so the status can lead. It is read after the title, and stands 4 from it, as a link's icon from its words.
- Rows on a phone: unread stands in the page's edge, in one column down every list, no longer after each title.
- StatusIcon: the icons of every status, named after what they show: `circle-half`, `circle-check`, `circle-alert` and the rest.
- StatusMark, Badge and Rows: `mark` takes those names now, `circle-half` where it was `waiting`.
- WorkStatus and WorkBoard: an issue's status is drawn in the same icons, as an outline, no longer as a filled disc.
- Page with an AgentWorkspace or a ChatWorkspace: while a phone's keyboard is up the work takes the room over it, so the prompt stands on the keyboard and the title stays in view.
- SidePanel, Inspector and the panel of an AppFrame stand over the keyboard too.
- PromptBox: a button in it pressed by a finger leaves the field its focus, so after Send the keyboard stays up and the box stays where it is.
- The same in `@interspan/solid`.
- Rows: a face, an icon, a brand and a status stand centered in one column of 20, 8 before the title, so lists stacked on a page start their titles on one line. Faces are 20, they were 24.
- Rows: a part steps in with its title, and the rows over it keep the page's edge.

## 0.196.0 (2027-01-02)

Status as a mark

- StatusMark: how a thing stands as a ring, from idle and working to waiting on you, ready for review and done.
- Rows: `status` takes a `mark` and then shows it alone, so titles start sooner.
- Badge: `mark` draws how a thing stands before its words.
- The same in `@interspan/solid`.

## 0.195.0 (2027-01-02)

Rest a finger on a message or a row

- Menu: `longPress`, for a message. On touch no button stands beside the message. A finger that rests on it opens the reactions and actions as a sheet from the window's foot, a tap outside or a drag down closes it, and a screen reader still finds the button.
- Rows with a `menu`, and a sidebar's rows and groups with `actions`: on touch the "…" goes and a resting finger opens the same sheet. A swipe across a row still shows its `actions`.
- ContextMenu, and the `menu` of a Table: a resting finger opens the sheet too.
- The same in `@interspan/solid`.

## 0.194.0 (2027-01-02)

A menu on a sidebar group

- Page and Nav: a group takes `actions`, a menu beside its name for what is done with the group itself. It also opens on right click and with Shift F10.
- The same in `@interspan/solid`.

## 0.193.0 (2027-01-02)

A frame and a banner picked apart

- DecorationPicker: `part` picks only what hangs on the face, or only the banner behind it. Left out, one choice is both, as before. A `value` of undefined picks no tile, for someone who wears a mix.
- DecorationPicker and ThemePicker: `hideLabel`, where a tab or a title already says it. ThemePicker takes a `label`.
- The same in `@interspan/solid`.

## 0.192.0 (2027-01-02)

Pictures in a chat as a messenger shows them

- MessageMedia: the pictures and videos of a message in their own shape, with no box around them. Two stand whole, more are one block, and the fourth counts the rest.
- Attachments: what goes with the message being written, in one row, each with its cross in the corner. One still on its way stands back.
- MessageRunItem: `media` stands over the words, outside the bubble. Without words there is no bubble.
- The same in `@interspan/solid`.
- Rows: `level` marks a row as a part of the one before it: its mark steps in and a thin line leads to it from that row's mark. In a list with statuses, titles keep their one edge.
- Rows: a link takes a `tone`, which colors its mark and its words, and a `name` to read out when only its mark says how it stands.
- Rows: on touch, links stand as close to their row and to each other as with a pointer.
- Rows: a small mark keeps to the line of its tag and its title when the end moves under the title.
- AgentWorkspace and ChatWorkspace: under 1100 the work scrolls up and down only. A finger no longer drags or bounces it sideways.

## 0.191.0 (2027-01-01)

A tag beside a row's title

- Rows: `tag` stands right after an item's title, such as Out of office after a name. It leaves `badge` free for unread, so both can show.
- The same in `@interspan/solid`.
- Page: with `sidebarSearch="brand"` and `phoneHeader="title"`, the open menu on a phone has the search as an icon in its top line, beside the main action, and no search row. It takes a Command with an icon.

## 0.190.0 (2027-01-01)

A way to what waits out of sight

- Table: on a phone, a pressed, chosen or open row with a column `under` the rest is filled as one piece. Each cell drew its own patch, as tall as its words, and the column under them had none.
- AgentWorkspace and ChatWorkspace: `unseen` stands over the top of the work with words and an arrow, and leads to something off screen, such as an unread thread.
- The same in `@interspan/solid`.

## 0.189.0 (2026-12-31)

A person's picture wherever their name stands

- Award: `avatar` puts the picture of who holds it before their name.
- Comment: `avatar` on the comment and on each reply.
- Rows and Tiles: `by` says whose a row or a tile is, by picture and name.
- Table: `icon` before a column's name, for a table that compares people.
- RadioGroup and Checkbox: `icon` before a choice.
- Charts: `logo` takes `{ src }` for a person's picture as well as a provider.
- WorkBoard: `assignee.showName` puts the name beside the picture.
- Avatar: `marks` after the name, such as awards. Picture, name and marks are one piece, with one HoverCard or link around them.
- MessageRun: `authorMarks`, part of the name's link. The card and the link reach over the picture, the name and the marks with no gaps.
- HoverCard: inside a link it also opens when the link has the keyboard's focus.
- Page and AppFrame: `account.avatar` puts the picture of who is signed in before their name.
- The same in `@interspan/solid`.

## 0.188.0 (2026-12-31)

Threads you can read from the conversation

- Avatar, ProfileBanner and DecorationPicker: `cat`, `ribbon`, `critters` and `otter` go with the themes of the same name.
- ThemePicker: an item with `toEarn` stands under the others, in gray, with what it takes.
- BarChart, LineChart, AreaChart and ChartPanel: series are named in a row over the plot, each after a square of its color. They stood beside the plot and took their width from it, so a chart grew and shrank with its longest name. A mark is still named at its end.
- A series that is hidden keeps its place among the names, with an empty square. It moved to the foot of them.
- A series with `tone: "neutral"` beside others is the gray of the rest. It had almost no color, so "Others" was not to be seen on a dark page.
- BarChart: bars under 3 px wide close up into one shape. On a phone, 12 weeks of stacked days read as dashes.
- Picker: `steady` makes the closed picker as wide as its longest choice, so nothing beside it moves when another is picked.
- Picker: the row that picks none, "All people", is set apart from the options by a line, and leaves no room for a mark it doesn't have. With `kind="many"`, one that is picked shows its mark on the closed picker.
- Heading: on a phone, words in `badges` stand on the title's middle. They stood at the top of its line.
- MessageThread: the thread that hangs from a message, in a MessageRunItem's `thread`. A card says how many replies there are and shows the newest one, joined by a line to the picture of who began it. Without `last`, as on a resolved thread, it is one quiet line.
- MessageRunItem: `floatingActions` stand over the message's top edge, at the end of the name's line, and take no room. The gaps between messages are one size now.
- Inspector: `tools`, two or three icon buttons beside the cross. With them the title keeps to one line.
- Inspector: `onBack`, a chevron before the title that goes back to the list it was opened from.
- The same in `@interspan/solid`.
- ThemePicker: the whole site in one of four themes, cat, ribbon, critters or otter, each with its own colors in light and in dark. The choice is remembered, and modeScript applies it before the first paint. `useTheme` reads it and `chooseTheme` sets it.
- Page `scene` draws the theme's pixel scene along the foot of the page, behind the work.
- The same in `@interspan/solid`, where `createTheme` reads the theme.
- Colors mix in OKLab, so a tint of orange or red keeps its hue on a page of any color.

## 0.187.0 (2026-12-31)

A train to earn, and digits that read

- Heatmap: a day can say why nothing was due on it, `off: "Out of office"`. With nothing on it, its cell is crossed out, and the tooltip and the table for screen readers say why.
- Heatmap: with `parts` the tooltip lists only what is above 0, and the table has no column for the sum.
- WorkStatus and WorkBoard: the filled part of a started status is a true slice, so three quarters is 270° and a half is 180°. It was a dash along a circle and ended a little past its angle.
- Rows: `menu` on a row that opens holds everything that can be done to it, behind a mark after its `actions`.
- Rows: `links` are what belongs to a row, such as a task's pull requests, on a line under its words. Each is a link, or a button with `onSelect`; `isClosed` strikes it through.
- ChatWorkspace: in an app's screen, an open inspector ends on the window's right edge and foot, and a Dock's panel on its right edge. They stopped a page's margin short. The bar's actions stay where they are, and the work gets the room.
- MessageRunItem: `reactions` stand on the footer's line, beside the thread link. Under the message they left the height of the hidden toolbar empty above them.
- Avatar, ProfileBanner and DecorationPicker: `train` runs on tracks round the face, and over a viaduct at dusk.
- Award: `pull`, a pull request.
- Award: `second` and `third` have a bold, upright digit.
- The same in `@interspan/solid`.

## 0.186.0 (2026-12-31)

Eleven new decorations

- MonthCalendar: every month is six weeks of one height, whatever it holds, so nothing moves from one month to the next. Fewer events in a week have more lines each. What a day has no room for is behind its "+3", which opens the whole day.
- YearCalendar: every small month has room for six weeks, so the rows of months are as tall in any year.
- The month of a date Field, and of a Picker's custom span, is six weeks too: its panel and its arrows stay where they are.
- Dialog: outside a page, its title and words take no margin from the browser, which stood them 15 px too far apart.
- Heatmap: `parts` names the things a value adds up, by their keys on a row. The tooltip lists each, Messages to agents 12 and Commits 3, in place of the sum, and the table for screen readers has a column for each.
- Avatar, ProfileBanner and DecorationPicker: `harvest`, `blossom`, `fireflies` and `snowfall` are a year on a farm, `neon`, `drones`, `orbit` and `code` look ahead, and `drip`, `arcade` and `dragon` are loud. Each has a scene, and colors of its own whatever its tier.
- Table: rows always pass under the held column names and totals, also where a cell holds something with a `z-index` of its own. Its figures were drawn over the column names.
- The same in `@interspan/solid`.

## 0.185.0 (2026-12-31)

Faces in a stack

- Page: in an app, all that scrolls passes under the held title. The name and the button of a wide Section were drawn over it.
- Charts: the tooltip shows over a held title, as every other tooltip does.
- Inspector: `views` puts a tab for each view in the head, in the title's place and on one line with the cross. The title is read out, and the open view fills the panel.
- Heatmap: with `by="hour"` the cells fill the width of its column. They stop growing in height at 24, so a wide page makes them wider, not taller. Before, the whole chart stopped at 576 px.
- BrandMark: slack and discord, in the text's color like the other social marks.
- DecorationPicker: the ones not earned yet stand in a group of their own, “To earn”, under those to pick. They were mixed in between.
- ScrollArea, Page, Command and everything else that scrolls: content that was scrolled and then came to fit no longer keeps its fade over the first row.
- AvatarStack: a few people as one small mark, each face over the edge of the one before. Five show, then a count, with every name in the tooltip.
- Heatmap: with `by="day"` January is named by its year, 2027, so a year that spans two Januaries no longer names both Jan. Where December stands too close, as on a phone in the first days of January, the year takes its place.
- The same in `@interspan/solid`.

## 0.184.1 (2026-12-31)

- Page: a primary action alone in the sidebar is as wide as the rows under it, with its icon and words over theirs.
- Page: with `phoneHeader="title"`, a primary main action shows its icon in ink. It had the color for a dark fill it does not have there, so it could not be seen.
- The same in `@interspan/solid`.

## 0.184.0 (2026-12-31)

A month you can move things in, and a year

- MonthCalendar: with `onMove`, an event with `drag` moves to another day by mouse, or with Alt and an arrow. With `drag: "ends"` it is also made longer or shorter at its ends. Escape gives a drag up.
- MonthCalendar: a mouse drawn over several days adds on all of them. `onAdd` gets the first and the last day.
- MonthCalendar: what is over is quieter, and the first of a month carries its name.
- YearCalendar: twelve small months, with the days that hold something marked. A press opens the month.
- The same in `@interspan/solid`.

## 0.183.4 (2026-12-31)

A model's logo in the text's color, an agent's in its own

- Charts, WorkTag and ChatReference: a `logo` of a model company, such as Anthropic, takes the color of the text. Claude Code, Codex and Antigravity keep their own.
- The same in `@interspan/solid`.

## 0.183.3 (2026-12-31)

- Page: with `phoneHeader="title"`, the page's own icons, the main action and the menu stand evenly in the title's row. A last icon with a tooltip stood 14 px off its middle, and the main action's icon 4 px.
- The same in `@interspan/solid`.

## 0.183.2 (2026-12-31)

- Table: a time that starts its cell still starts with a capital, but no longer makes the browser work out half the page's styles again at every change. On a busy page that was half of all style work.
- The same in `@interspan/solid`.

## 0.183.1 (2026-12-31)

- Award: a picture stands on the page again, small 16 px and large 64. Only an honor's plate is the reverse of the page.
- The same in `@interspan/solid`.

## 0.183.0 (2026-12-31)

- Rows: `status` says how a thing stands as a small tag before its title, so the two are read together. The tags of a list share one column, so its titles start on one edge. `badge` still ends a line.
- Inspector: Tabs with `variant="line"` straight in it part it into views. The names stand on its text edge and their line runs side to side, as the sections' lines do.
- Heading: on a phone in an app, small fields, selects, pickers and filled buttons in `tools` are as tall as a Segmented beside them, 44 px. They stayed at 32, as did a button with a Tooltip in a Row.
- Page: `brand.mark` says where a logo's mark ends and its name starts. In a sidebar the mark centers over the rows' icons and the name starts where their words do. On a phone the name starts where the menu's words do.
- The same in `@interspan/solid`.

## 0.182.0 (2026-12-31)

A month as a page

- MonthCalendar: a month with everything on it written out, and what runs over several days as one bar. In an AppFrame it fills the window, and a full week grows instead of ending in "+3". On a phone an event shows its icon.
- The same in `@interspan/solid`.

## 0.181.0 (2026-12-31)

An agent's logo on a tag and on a linked thread

- WorkTag, and a WorkBoard item's `tags`: `logo` puts a provider's logo in place of the square, as the agent at work on an item.
- ChatReference: `logo` puts it in place of the link mark.
- The same in `@interspan/solid`.

## 0.180.0 (2026-12-31)

An app with no bar over its work on a phone

- Page: `phoneHeader="title"`, for a page with `header="side"`. On a phone the main action, as its icon, and the menu stand at the end of the page title's line. The row holds at the window's top while the work scrolls, and the logo is at the head of the open menu.
- There, a page's title is one line long. Its icons go before the two, its actions with words under it, and badges with no room step out whole.
- The title is the page's own Heading, straight in the Page, as a workspace's toolbar, or anywhere in the page with `back`.
- Left out, nothing changes.
- The same in `@interspan/solid`.

## 0.179.0 (2026-12-31)

Awards on the reverse of the page, and logos in charts

- Award: each picture stands on a square that is the reverse of the page, black in light mode and white in dark, as an honor's plate does. Small it is 22 px, large 66. Not earned yet, it is an outline.
- BarChart, LineChart: a series takes `logo`, the provider's logo before its name, beside the chart and in the tooltip. It leaves the color alone, where `brand` sets it.
- BarChart: lying down, `logo` names the key of the provider whose logo stands before each row's name.
- Award: a large picture without its name takes only its own height. An unseen letter stood over it and pushed it 27 px down.
- The same in `@interspan/solid`.

## 0.178.1 (2026-12-31)

- Avatar: at `size="profile"` the name stands 12 px clear of the furthest a decoration hangs, under it in a ProfileBanner and beside it elsewhere. A laurel nearly touched it.
- The same in `@interspan/solid`.

## 0.178.0 (2026-12-30)

A limit says when it starts over, and whether it lasts until then

- Meter: `note` is a line under the bar, such as when the limit starts over. The bar is then twice as high.
- Meter: `pace` marks where an even use would stand by now and says what follows from it. `isOver` turns the bar and the words orange.
- Meter: `format="percent"` with `max={1}` reads "42% used". It read "42% of 100%".
- Rows: `meter` ends a row with a limit's name, percent and bar, in columns that line up down the list.
- The same in `@interspan/solid`.

## 0.177.1 (2026-12-30)

- MessageRun: a name stands on one line with the initials in the picture beside it, and an agent's with its time. It stood up to a pixel off them.
- Award: an honor's plate among words centers on their capitals. It hung a pixel under them, and pushed a sender's name off its picture.
- Heading: on a phone, a plain icon that ends the actions stands on the page's edge with its tip too. It stood 14 px in.
- The same in `@interspan/solid`.

## 0.177.0 (2026-12-30)

An app's menu on a phone keeps the sidebar's rhythm

- Page and Header: in an app's menu every row and every group's name is one line. A name too long for it ends in an ellipsis.
- Page and Header: rows and group names there stand 44 px apart, with 16 more between groups, whether or not a group has an add button. A page with `layout="screen"` had wider gaps than one with `layout="app"`.
- Page, Header, Nav, Rows and Tiles: the name of something unread takes weight 600, `--interspan-font-weight-unread`. At 500 it was hard to tell from the names beside it.
- Nav: a row with a badge and no icon is as tall as the rows beside it.
- The same in `@interspan/solid`.

## 0.176.0 (2026-12-30)

Progress on awards of every tier, and names over lying bars

- Award: `progress` works with a tier and on an honor: the level, and a square for each time the next one takes, in the tier's color. It takes the place of "×3", also without a tier, so what is earned once reads as one thing that grows.
- BarChart: lying down with two or more series, their names stand in a line over the bars, in the order of the parts. They were left out, so the colors said nothing. `onHiddenChange` works on them too.
- The same in `@interspan/solid`.

## 0.175.0 (2026-12-30)

Status marks as issue trackers draw them

- WorkBoard: Done, Canceled, Duplicate and Triage are filled discs with their sign cut out, Backlog is evenly dashed, and Duplicate no longer looks like To do. Every mark takes its `color` exactly, where open circles were mixed with the text color.
- WorkBoard: `progress` on a group says how full the mark of a started one is, so In progress and In review differ. Half without it, as before.
- WorkStatus: the same mark on its own, for a row, a menu or a panel.
- The same in `@interspan/solid`.

## 0.174.0 (2026-12-30)

Sidebar groups that fold

- Page, Header and Nav: a group in `nav.groups` takes `open` and `onOpenChange`. Its name becomes the button that opens and closes it, with a folder's arrow, and the page keeps which. The add button stays.
- Closed, a group still shows the page you are on and the pages whose badge is unread, warning or error.
- A group that folds takes no `href`: its name does one thing.
- The same in `@interspan/solid`.

## 0.173.2 (2026-12-30)

- MessageRun: what stands after the name, such as an honor or a time, is 12 px from it on both sides of a conversation. It was 8.
- The same in `@interspan/solid`.

## 0.173.1 (2026-12-30)

Words beside each other stand on one line

- Words set in a plain line stood up to a pixel off the words of a button beside them, since a box is not centered on its letters. They are now centered on their capitals in Segmented, Badge, Avatar, Kbd, Command, Menu, Picker, ScopePicker, Rows, WorkBoard, Message, Comment, Stepper, and a Table's paging. Heights and widths stay as they were.
- Avatar and Kbd: the initials and the key are a step smaller than the words beside them, and now share their baseline.
- Award: a picture alone among words centers on their capitals. It hung a pixel low.
- WorkBoard: on the board, a card's first line is as tall with nobody on it, so its menu stays on the middle of its ID, on a phone too.
- The same in `@interspan/solid`.

## 0.173.0 (2026-12-30)

Decorations that move, and a banner for the head of a profile

- Avatar: at `size="profile"` a decoration is drawn finer and moves, for five seconds and then while it is pointed at: 48 cells round the face where a small one has 16. Its tier still sets its colors, `legendary` in bands of pink, purple and teal.
- Avatar: smaller, a decoration keeps its picture and stands still. It moves a pixel at a time while it is pointed at.
- ProfileBanner: the head of a person's page or card, with the scene of what they wear: northern lights, fireworks, a storm, stars rushing past, fire or falling leaves. An Avatar of size profile stands over its edge. In a HoverCard it is the whole card, to its edges.
- ProfileBanner moves for five seconds as it comes into view, then while its scene or picture is pointed at.
- Twelve frames a second, and only what is on screen in a tab in front is drawn. Asked for less motion, each stands still.
- DecorationPicker: each choice shows its banner. One moves for five seconds as it is picked, and while it is pointed at.
- The same in `@interspan/solid`.

## 0.172.1 (2026-12-30)

Titles on one line across lists

- Rows to choose from and rows that open something: the room before a title is 24 px in every list with marks, as it was only beside a picture. Lists of people, channels and files stacked on a page start their titles on one line. Titles after an icon or a brand move 8 px.
- Rows: icons and brands start on the page's edge, as pictures do. Beside pictures an icon stood 4 px in, and a brand was drawn larger than in a list of its own.
- Rows: when a row's end goes under its words, a picture is centered on the words. It stood 4 px low.
- The same in `@interspan/solid`.

## 0.172.0 (2026-12-30)

A heat map of a year, or of a week's hours

- Heatmap, from `interspan/charts`: `by="day"` draws the last year with a column for each week and the months over it, `by="hour"` the hours of a week. It fills its width with square cells. Where a year has no room, as on a phone, the cells keep their size and the latest weeks show.
- Heatmap: steps go by rank among the cells above 0, so one huge day leaves the rest as they were. Half are teal, the next quarter purple, then pink, and the best twentieth take a legendary badge's bands. Each step is further from the page than the last, in light and in dark.
- Heatmap: the pointer and the arrow keys read a cell, `onSelect` gives its row, and `partial` outlines a day still running.
- The same in `@interspan/solid`.

## 0.171.0 (2026-12-30)

A conversation on a phone reads like a messenger

- MessageStamp: when the messages under it were sent, in the middle of the conversation.
- MessageRunItem: on touch, `floatingActions` stand beside the message's first line, not on a row under it. Give them one mark there, a Menu.
- MessageRun: on touch, plain messages in a row stand 24 px apart, so two short ones no longer read as one.
- Menu: `reactions`, a row of emoji over the actions, with all the others at its end. Left and Right go along it.
- Heading: `back`, an arrow before the title to where the screen was opened from. The arrow, the title and the actions share one middle.
- PromptBox: `variant="line"` stands the controls beside the words. They keep to the last line as the words grow.
- The same in `@interspan/solid`.

## 0.170.1 (2026-12-30)

- HoverCard, Tooltip and the cards on Rows and MessageRun open only once the mouse itself moves onto the thing. They opened by themselves when a menu closed or the page scrolled and left something under a mouse that stood still, and could cover the button about to be pressed. The keyboard's focus opens them as before.
- HoverCard: `onArrive` waits for the same, so a page loads nothing for a mouse that stands still.
- The same in `@interspan/solid`.

## 0.170.0 (2026-12-30)

Badges for the few

- Award and NewAwards: `tier="legendary"`, bands of pink, purple and teal with an ink edge. Decorations take it too.
- Award and NewAwards: `tier="honor"` is one plate, the reverse of the page, with its picture and name on it at any size and an edge in the same three colors. Not earned yet, it is a gray outline.
- An honor's pictures are its own: `honorGoat`, `honorTen`, `honorCrown` and `honorOne`. `HonorArt` is their type.
- Award: fourteen more pictures: `stopwatch`, `branch`, `calendar`, `bots`, `shoe`, `hundred`, `podium`, `medal`, `coins`, `bubble`, `hourglass`, `list`, `second` and `third`.
- MessageRun: the picture is centered on the name beside it. It hung below.
- The same in `@interspan/solid`.

## 0.169.0 (2026-12-30)

Steps at the foot of the sidebar

- Page and Header: a row in `secondary` takes `onSelect` in place of `href`, for a step done here such as "Retry connection". It is a button that looks as the links beside it do. In the menu it closes the menu first and gives focus back to the menu's button.
- Page and Header: folders and the account's steps in the menu can be pressed along the whole row, as its links can.
- The same in `@interspan/solid`.

## 0.168.1 (2026-12-30)

A workspace holds still sideways

- AgentWorkspace and ChatWorkspace: work that holds a Table no longer slides sideways by the room the table keeps around itself, 24 px on a phone and 12 on a desktop.
- ChatWorkspace: the bar no longer slides by a small button's touch area.
- The same in `@interspan/solid`.

## 0.168.0 (2026-12-30)

Badges by tier, decorations to wear on a picture, a picture for the head of a profile, and a person's card wherever they are drawn

- Award and NewAwards: `tier` says how hard a badge is to earn and sets its color however often it was earned: `common` a dull brown, `rare` blue, `epic` purple over pink. It takes the place of the level and its squares. Without it nothing changes.
- Avatar: `decoration`, something earned that hangs over the picture's edge: laurel, crown, flame, leaves, bolts or stars, in its tier's colors. It takes no room, so nothing moves when it is put on.
- MessageRun takes the same as `avatarDecoration`, and Rows and WorkBoard inside `avatar` and `assignee`.
- DecorationPicker: the choices on someone's own picture. The ones not earned yet are gray and say what they take.
- Avatar: `size="profile"`, 80 px, with a larger name over its description.
- MessageRun: `authorPreview` opens in a HoverCard over the speaker's picture and name. It stays put as the pointer goes from one to the other, and opens as the keyboard reaches the name.
- Rows: `preview` on an item's `avatar` does the same over its picture and title, in rows to choose from, rows that open something and rows `across`.
- Rows: a picture `across` has a column of its own. It lay over the title.
- The same in `@interspan/solid`.

## 0.167.0 (2026-12-30)

A sheet beside its list

- Inspector: `beside` on a sheet keeps the page in use from 1100 px. No veil, the bar and the search key stay in reach, and a press on another row shows that row. Under 1100 px it lies over the page as before, and so it does in browsers that can't hold a fixed panel in an app's page (Safari before 18.4). Focus that goes to a control it covers closes it.
- Inspector: on any sheet, Up and Down go to the thing before and after, and focus stays in the sheet when a step reaches the end of the list.
- Table: the row that becomes `current` scrolls into view, so stepping past the last row on screen keeps the list in step. Once its panel closes, focus goes back to it.
- Table: one that sizes its columns by what they hold (`narrow` with `nowrap`) no longer swipes while there is room for all of it.
- Table: a Time that starts a cell starts with a capital, "Just now", as the words around it do.
- Table: `fold: "hidden"` leaves a column out where the others fold, for a fact the row opens to.
- Figures: `size="small"` for the facts in a panel, two to a row, a name over each value. `lead` sets the ones the rest explain at title size. A value can hold a Link.
- The same in `@interspan/solid`.

## 0.166.3 (2026-12-30)

- Page and Header: the mark on the menu button is square on every screen, zoom and text size. Safari could draw it a pixel wider than tall, and large text cut its top off.
- Page and Header: the menu button's two lines are sharp. They fell between pixels.
- Badge `unread`, Status, Name and the squares of a diff's count: square at every zoom and text size too.
- The same in `@interspan/solid`.

## 0.166.2 (2026-12-30)

- ProviderLogo: `colored` draws Codex in its blue to violet and Antigravity in its four colors. They took the text's color.
- The same in `@interspan/solid`.

## 0.166.1 (2026-12-30)

- MessageRun: with `variant="bubble"` a message is a received one mirrored. From the end of the line: the picture, the name, then the tag and the time. The reply link ends on the bubble's edge, and the buttons stand at the far side with the menu outermost.
- MessageRunItem: a small Button as the `thread` starts on the message's edge with its words. It used to stand 4 px in.
- The same in `@interspan/solid`.

## 0.166.0 (2026-12-30)

Lists to scan and act on, as an inbox

- Rows: `across` puts each open row on one line in columns, the title, then `topic` and description, then `note` and trail, so names line up under names and times under times. A list under 560 wide folds each row in two.
- Rows: `actions` act on an open row without opening it, as Archive does. With a pointer or the keys they show over the row's end, so nothing moves. On touch a swipe shows them, and a long swipe does the first.
- Rows: `icon` gives a row a mark of the page's own, and `expanded` says that the row's own list is open under it.
- Rows: an unread mark sits right after the title it marks. It stood at the row's far end.
- TabLinks: `variant="switch"` shows the names alone, for an app's bar.
- Menu: `variant="plain"` opens from words with no fill.
- Writing: `size="reading"` for a letter or a comment.
- Command: the chosen line keeps its keys. It swapped them for "Run".
- The same in `@interspan/solid`.

## 0.165.1 (2026-12-30)

- Picker, Menu, Popover and the rest that floats: on a phone, a finger's drag in an open one never scrolls the page behind it, at the end of a list, on its search line or on a list that fits.
- Picker and Menu: a list no longer shifts as a finger starts to scroll it.
- The same in `@interspan/solid`.

## 0.165.0 (2026-12-30)

- Tiles: `badge` on an item ends its title's line with a tag, as it does on Rows. Titles and metas in a row stay on the same lines with or without one.
- Tiles: a title of one long word, like a file's name, breaks inside its tile.
- The same in `@interspan/solid`.

## 0.164.2 (2026-12-30)

- Table: on a phone, a table with a column that stands under the rest keeps every row, the names and the totals on the same columns. Each row used to space its own cells by what they held.
- Table: on a phone, what folds under a person, a name with an owner or larger words no longer lies on the line above it, and stands clear of the rule under it.
- The same in `@interspan/solid`, where a picture or a badge that folds is no longer lost.

## 0.164.1 (2026-12-28)

- Table: on a touch screen a Switch or a Checkbox in a cell of its own takes 44 px. It looks as it did.
- Page: on a phone, the account's rows in the menu show their icons, as they do in the sidebar's menu.
- The same in `@interspan/solid`.

## 0.164.0 (2026-12-24)

Phone fixes, and time zones by their short names

- Name: with `wrap` it no longer runs out of a Table's row or over the fact under it. A sentence goes on after it on the same line, and with a mark each line starts after the mark.
- Table: on a touch screen the box that chooses a row takes 44 px, up to the row's words. An arrow beside it stands further off, so each has its own.
- Field and Select: on a touch screen a small one is pressed over 44 px, as a small Button is. It looks as it did.
- Time and the charts: more zones go by their short name in English: IST for India, CET, BST, AEDT, SGT, HKT, where they said GMT+5:30 and so on. No name stands for two zones, so Ireland's summer and Israel keep their offset, as does a zone with no such name.
- The same in `@interspan/solid`.

## 0.163.0 (2026-12-24)

- Award: nine more pictures. A plant that grows (sprout, bloom, tree), a house and what stands in it (pot, book, lamp, telescope), and a mug.
- The same in `@interspan/solid`.

## 0.162.0 (2026-12-24)

- Charts: where rows are closer than a day, the tooltip names the zone they are counted in, "Dec 12, 14:00 UTC". The rows in a ChartPanel's dialog do too. A chart in the reader's own time names none.
- Charts: days counted in another zone than the TimeZone around the chart name theirs, "Dec 12, 2026 UTC".
- The same in `@interspan/solid`.

## 0.161.0 (2026-12-23)

Badges to open

- NewAwards: what was just earned, in a Dialog someone opened for it. Each arrives after the one before it and hops once; asked for less motion, they fade in one by one. A level reached since the last time is said in place of the description.
- Award: a chest, for what waits to be opened.
- The same in `@interspan/solid`.

## 0.160.0 (2026-12-23)

- Segmented: in a Toolbar or a ControlColumn each option is as wide as its own label, as it is everywhere else, where all of them shared the column in equal parts. The group ends at the page's edge beside a title and in `end`, and starts its column in a Toolbar.
- ControlColumn: beside a title it grows for a Segmented that needs more, so the options no longer take a second line on a small window.
- On a phone nothing changes: a Segmented fills its line in equal parts.
- The same in `@interspan/solid`.

## 0.159.0 (2026-12-23)

- TopLists: the first few of something, as the list in a Summary has them: a label, then a short line for each with its name and its value. A few lists stand side by side where there is room, down to 144 px each. With `href` the whole line is the link.
- Name, and an item of a list: `help` says what the name means, in its tooltip.
- The same in `@interspan/solid`.

## 0.158.0 (2026-12-23)

- ChartPanel: press a series' name beside the chart to hide it, and again to show it. The dialog opens with the same ones hidden.
- ChartPanel and Stat: `mark` puts a ProviderLogo or an icon before the figure, for one that is a name.
- ChartPanel: on a phone the date of each row keeps to one line and stays in view while the other columns swipe.
- Table: in a Dialog it no longer breaks a word or a time in the middle on a phone. It swipes, as it does on a page. For a date you write yourself, give its column `nowrap`, or use Time.
- The same in `@interspan/solid`.

## 0.157.0 (2026-12-23)

A side panel that stays from page to page

- SidePanel: a chat, or other help, at the window's end. Its title, its icon buttons and the PromptBox at its foot hold still while the rest scrolls. Closed, what it holds stays alive, so an answer goes on being written.
- SidePanel: `follow` keeps the newest words in view until the reader scrolls up, and a button then jumps back. `onResize` lets its edge be dragged or moved with the arrow keys, 360 to 720 px, for the app to remember.
- SidePanel: opened from a dialog or a sheet it stands on top, and focus goes back to what opened it.
- Page: `panel` holds one. The page makes room for it from 1100 px, it lies over the page under that, and over all of it on a phone.
- The same in `@interspan/solid`.

## 0.156.0 (2026-12-23)

A chart with its actions

- ChartPanel, from `interspan/charts`: a name with help, one figure and its change, and controls around a line, area or bar chart. Its menu expands it to a dialog with the rows behind it, which sort and search, and which series show; downloads them as CSV; copies its link; and opens it elsewhere. It shows under the pointer or in focus, and always on a touch screen. The rows are given once.
- ChartPanel: loading, empty and failed stand at the chart's own height. `onResetZoom` shows Reset zoom while zoomed in.
- The same in `@interspan/solid`.

## 0.155.0 (2026-12-23)

A titled part of a data page

- Section: with `wide`, the name stands over the content and the content takes the whole width, for a table or a chart. It has a count, a badge and one action on the name's line, and its controls keep their size.
- Section: a Toolbar that opens a wide part with no action shares the name's line, also inside a table component of your own.
- Heading: inside a wide Section it is read out one level under the section's name, and its size is `heading` when left out.
- The same in `@interspan/solid`.

## 0.154.1 (2026-12-23)

- Links that take two rows no longer take each other's presses. A pointer's press area ends 8 around the words, and for a finger the rows stand a full target apart: Link, LinkRow, Breadcrumb, Summary and the footer. In a Segmented on two rows each option keeps its own press, and so does each of several copyable codes in one paragraph.
- Summary: figures share a line when a label takes two, also with `help`. Its name wraps in place of an ellipsis, with the code name beside it and what is wrong under it in words, so a HoverCard says what the mark on its opener means.
- Stat: a label with `help` that takes two lines grows down, not up over what is above.
- Amount and Stat: numbers one under the other have the same decimals: $4.00 by $932.71, 4.0K by 4.2K, 12.0% by 12.4%.
- The same in `@interspan/solid`.

## 0.154.0 (2026-12-23)

Amounts, names, and a card filled by parts

- Amount: a short number, "$4.2K", with the exact one in its tooltip and read out, "$4,204.50". It takes the charts' formats and a unit.
- Name: the name of a project, a person or a model, with a mark, a link, its code name and what is wrong with it. It stands in a sentence or a cell, ends in an ellipsis or wraps, and marks what a search found.
- Summary: what is known about one thing, by parts: figures, a trend, facts, a short list and links. It fills a HoverCard or stands on a page, and keeps its places while it loads.
- HoverCard: `onArrive` starts loading as the pointer arrives.
- Tooltip: `whenCut` opens only over words that end in an ellipsis.
- Stat: `tone` colors a number that is bad itself. Its exact number is in a tooltip and read out.
- Charts and amounts: 17 currencies, such as HUF and COP, had cents in Safari and none on a server. Every browser now writes the same.
- The same in `@interspan/solid`.

## 0.153.1 (2026-12-23)

- Time: a date with its hour reads the same in Safari as on the server, "Oct 27, 6:56 PM". Safari wrote "Oct 27 at 6:56 PM" once the page woke, and the line got wider.
- The same in `@interspan/solid`.

## 0.153.0 (2026-12-23)

Times that read the same everywhere, and a refresh button

- Time: when something was or will be, as "2 hours ago", "Nov 3, 2026" or "Oct 27, 6:56 PM". The exact time and its zone are under the pointer, with an end time for a span. It keeps up with the clock.
- TimeZone: put one around the app, and every Time and chart inside follows it.
- Refresh: reads data again, as an icon or with words. It shows fresh, out of date, running and failed in one size, and says the source and the age under the pointer.
- Button: an icon alone can say a second line in its tooltip with `detail`.
- The same in `@interspan/solid`.

## 0.152.5 (2026-12-23)

- Table: a screen reader names a column by its name alone. With `onResize` it added the column's width, and with `selection` the box's label, over every cell.
- Table: the edge a reader drags says its width in pixels, not a bare number.
- The same in `@interspan/solid`.

## 0.152.4 (2026-12-23)

- Table: a long name in a row with `onOpen` wraps inside its row, with the figures on its first line, as in a row with `href`. It ran over the rows above.
- Table: a person's long name wraps inside a row that opens something.
- Code: a long value with `copy` wraps with the sentence around it, line by line.
- The same in `@interspan/solid`.

## 0.152.3 (2026-12-23)

- Table: options in a row stay on one line on a desktop, so they never lie over the row under them.
- Table: a column that stands `under` its row on a phone can hold a control, at its whole height.
- The same in `@interspan/solid`.

## 0.152.2 (2026-12-23)

- Table: a table inside a row's detail draws one thin line over its rows, not two. With its column names shown, no line runs through them.
- The same in `@interspan/solid`.

## 0.152.1 (2026-12-23)

- TabLinks: the open tab comes into view even when its row is drawn before it has its size, as on a page that loads in parts. A row the reader has scrolled stays where they left it.
- The same in `@interspan/solid`.

## 0.152.0 (2026-12-23)

- Accordion: the page can open an item with `open` and `onOpenChange`, or start it open with `defaultOpen`. `onOpenChange` alone tells the page what the reader opened.
- Accordion: an `id` keeps an item open when its name changes, as one with a count does.
- Accordion: `end` puts a figure, a badge or a button at the end of the line, beside what opens the item. `disabled` keeps an item as it is.
- The same in `@interspan/solid`.

## 0.151.0 (2026-12-23)

Tabs and filters that stay in view

- StickyRow: a page's TabLinks or Toolbar stays under the app header and title while the page scrolls. Rows stack, the lowest ends in one line, and a table's column names stand under them.
- It lets go where the rows would take over a third of the window. A phone keeps one short row.
- Project page: a new block that shows it.
- Page: in an app, nothing in the work passes over the header or the sidebar.
- The same in `@interspan/solid`.

## 0.150.1 (2026-12-23)

- ProviderLogo: the set is a fifth smaller. Every mark looks the same.
- The same in `@interspan/solid`.

## 0.150.0 (2026-12-23)

- Speed: changing words on a large page is quick again, about 5 ms on a page of 4,800 elements where 0.147 to 0.149 took 70. Styles no longer look through a page from above for what a table, a list of pages or a button holds.
- `npm run lint` fails on a style that would bring that back: a `:has()` above an element with no class or attribute.
- Heading: in an app, pickers beside a title with no actions end at the page's edge again, not 8 before it.
- Table in SolidJS: with seven columns, what folds under the first column no longer goes missing between 720 and 960.
- The same in `@interspan/solid`.

## 0.149.0 (2026-12-23)

Docs that work as shown, and words you can translate

Your language
- `setLanguage` translates every word Interspan writes itself, 177 of them, and its dates. Set it once, in React and SolidJS. `WORDS` is the list, and TypeScript refuses a word that is not on it.
- A form's errors are Interspan's own and say what to do: Enter 5 or more, Choose Dec 24, 2026 or later. The browser's words are gone.
- What failed reads one way in Dialog, Page and lists, and says to try again.

Docs
- Every example shows its SolidJS code beside React.
- Every prop of every component is listed, with what is required, straight from the types. Table's columns and rows have lists of their own.
- New pages: Text, Diagram, ProviderLogo, BrandMark, EmojiPicker, Message, ToolChain, PromptBox, Hooks, Language, Docs sites and Agents.
- Each heading has a link, and long pages list their sections at the side.
- Copy page gives any page as Markdown, and `llms.txt` lists them for an AI agent. The skill names every component and how to set it up.
- Search shows a component once and finds the common names for it.
- Each page has its own picture and description when shared.
- The changelog shows recent releases. Earlier ones are a page away.

Lint
- `interspan lint --words` finds words joined with a dot or a bar. It is off unless asked for.

Numbers
- Figures: trillions read as T, 5.5T instead of 5500B, in Stat, charts and meters. What rounds up to a thousand of its unit takes the next: 999.7B is 1T.
- Times keep a space before their unit, 640 ms and 1.5 s, in charts, Stat and tables.
- The same in `@interspan/solid`.

## 0.148.0 (2026-12-23)

What a full accessibility audit found, in React and Solid

From the keyboard
- The focus ring is thinner, 2 instead of 3, now that it is dark enough to see. Lists that move with the arrows (Picker, Command, Menu) ring the row they are on.
- Button and FileButton: a pending one keeps focus and its name, and acts once.
- Picker: Custom takes the keys into its month.
- Tab past the end of a date's month, a Custom range or a Menu closes it and goes on. Shift Tab goes back.
- Calendar: the keys never land on a day that cannot be picked.
- Stepper: at its end a button keeps focus. With no `unit` its buttons are named after the label.
- Contents: after a jump, reading and Tab go on from that heading.
- Toast: one with an action stays 20 seconds for someone on the keyboard, and says that F6 reaches it.

Read out loud
- Field date says its label, its day and whether it is required.
- Dialog confirm says what it will do. HoverCard describes its link. ToolChain says each step's status. Command says Copied.
- Table and Stat: a word with a hint is a button.

Seen
- ToolChain: each status has its own shape, not only its color.
- Forced colors: the chosen row, tab, file and value, and the slider, are drawn.
- ChatWorkspace and AgentWorkspace: at 400% zoom the page scrolls, so the messages have room.
- Right to left: Slider, Calendar, Tabs, code and the arrow keys follow the reading direction.
- Tooltip: the pointer can cross onto it to read it.
- Tabs: asked for less motion, the mark moves at once.
- Rows: a row’s number is whole again. 0.147.0 cut it in half.

On touch
- Checkbox, RadioGroup and Switch lines are 32 high. Video's scrubber is 42.
- FileGrid: a tap on the selected file opens it, and so does a screen reader's press.
- A dialog's long action wraps, a long Segmented takes a second line, and a long Badge stays inside its box.

## 0.147.1 (2026-12-23)

- Grid: a shelf of awards with more in each place, such as a goal, stands three to a row under the desktop width too.

## 0.147.0 (2026-12-23)

What a full behavior audit found, in React and Solid

What the reader did stays
- New data keeps what was chosen, typed and opened, in every Solid list. An item's content may be a function there, drawn once and kept.
- Dialog, Inspector and Command: `onClose` may leave them open, as to ask Discard changes? A changed Switch counts as a change.
- Dialog: works inside a form and inside a table row. A press outside or Escape closes one layer at a time.
- A form's reset clears dates, one-time codes, pickers and sliders too.

Controls say what the page holds
- Select, Switch, Checkbox, Slider and Field never show a value the page did not take. A Select whose value is not in its options says so instead of naming the first.
- Stepper: leaving it keeps the number. Slider and Stepper stay inside their ends.
- `disabled`: Menu, SplitButton, ContextMenu, OneTimeCode, Segmented and Stepper take it.
- `hint`, `onBlur` and `ref`: Select, Checkbox and RadioGroup take them, and a Picker with variant field.
- Switch, Slider, Segmented, Stepper, Picker and Writing can keep their own value with `defaultValue` or `defaultChecked`.
- Field date: `min`, `max`, `autoFocus`, `ref`, and Clear on a day that is not required.
- Filters and Picker: a value set from the URL shows its name with `chosen`.
- `data-*` and `aria-*` reach the page on every control.

Charts and numbers
- A value between two gaps draws a point. 150,000 values draw.
- An axis counts whole things in whole steps, and never writes $0.25K. No more 1m 60s or 1000K.
- A chart drawn on a server and in the browser agree on the day. An unknown currency or time zone no longer crashes the page.
- DiffBlock counts changed lines that start with -- or ++.

Focus, links and languages
- Enter that confirms a Japanese, Chinese or Korean word no longer picks a row in Picker and Command.
- Every link goes through LinkProvider: TabLinks, Pager, Command, MessageRun and BarChart too.
- Focus returns after a pending button and after a Dialog is taken off the page.
- Steps, Clauses and Contents: titles in any language get an anchor, and equal titles get one each.
- Nav: a folder opens when the reader moves to a page inside it.

Layout
- Tabs and TabLinks fade where more waits past the edge. Breadcrumb is cut inside its box on a phone.
- AgentWorkspace and ChatWorkspace: what scrolls under the title fades out. In a short window, as on a phone's side, the header's fade no longer covers the title.
- Long IDs wrap in their box. An empty list leaves nothing behind.
- Meter: a limit of 0 reads as full.

For developers
- Wrong wiring warns once in the console on localhost: sorting with no `onSort`, `open` with no `onOpenChange`, ends the wrong way round.
- Every prop that needs one has a comment in the editor.
- The same in `@interspan/solid`.

## 0.146.0 (2026-12-23)

Faster lists, charts and pages, and safer links

- Table: ticking a row no longer slows down with the page. In a table of 500 rows the browser restyled for 223 ms, now 5.
- Picker: a long list opens at once. Only the rows near the reader are drawn, so 5,000 options open in 0.13 s, not 3.9.
- Charts: the hover follows the pointer on long data. The hidden table behind a chart is no longer rebuilt at each move.
- Scrolling boxes are measured together before the first paint, so a page with many code blocks or tables is ready sooner.
- Links: an address that would run a script is never set, in Link, Command, Pager, Tabs, MessageRun and charts, in React and SolidJS.
- ProviderLogo renders on the server.
- API docs: a request goes straight to the API. To send it through your own server, pass `relay={{ path, header }}` to ApiPage. The page no longer assumes one.
- API docs: the sample key reads `YOUR_API_KEY`.
- `interspan add`: `--dir=path` works, and a flag it does not know stops it.
- Types for the stylesheet imports, and `interspan/pages/registry` is compiled JavaScript.
- The same in `@interspan/solid`.

## 0.145.2 (2026-12-23)

- Heading: with the reader’s text at 200% a title beside its pickers keeps whole words.
- Header and Breadcrumb: in larger text on a phone the menu button and a long trail stay inside the window.

## 0.145.1 (2026-12-23)

- Callout: a note of one line keeps a rule tall enough to read as one.
- Dialog: a list that scrolls inside one has room for a hovered row and its focus ring.
- Heading: on a phone a title stands at one height on every page, in a screen's own bar too.
- Heading: words alone beside a title stand on its line.
- Heading: on a phone three icons keep to the title's line, at 320 too.
- Table: folded under a row's name on a phone, a badge stands clear of the words above it.
- Inspector: a button in a section keeps its own width.
- MessageRun: who wrote it stays whole and where it ran is cut first.
- Rows: one title too long for any line no longer moves the end of every row under its words.
- PromptBox: on touch its controls keep to one line, so typing never adds a second. A model's name gives way first.
- Tooltip: a press closes it, so it never covers what the press opened.
- Award: the count shows from 2 up. "×1" says nothing.
- Grid: under the desktop width a shelf of large awards stands three to a row, not one tall column.
- Picker and Accordion: asked for less motion, the arrow turns at once.
- Picker: a field whose list has an option for nothing shows that option, not "Choose".
- The same in `@interspan/solid`.

## 0.145.0 (2026-12-23)

Getting started works from the first command

- Docs: every install command and import is for `interspan`, the package on npm.
- Install: steps for Next.js, Vite and SolidStart, each with whole files to paste.
- `@interspan/solid` is a file on each GitHub release, so SolidJS projects can install it before it is on npm.

## 0.144.2 (2026-12-23)

- Toolbar: in an Inspector or a dialog its controls fill their column, as they do on the page.
- ControlColumn: on a phone three segments fit it anywhere, not only beside a title.
- Heading: on a phone a button inside an element of your own, to hide it at a width, is as tall and as wide as the buttons beside it.
- The same in `@interspan/solid`.

## 0.144.1 (2026-12-23)

- Button: a plain full-width button at the end of a Form keeps its words centered under the button above. In a dialog over an app they sat half a padding to one side.
- The same in `@interspan/solid`.

## 0.144.0 (2026-12-23)

- Focus: the ring round a control is darker, so it stands at 3:1 or more on the page and on a quiet fill, in light and dark (`color-focus-ring`).
- Command: `chordOnly` leaves / alone, for a reader who turned single-key shortcuts off. ⌘K and Ctrl K still open it.
- The same in `@interspan/solid`.

## 0.143.0 (2026-12-23)

- Table: a row with a logo or a person beside its name reads from the name's first line. The figures and the menu used to center on the whole row, between the name's two lines.
- Table: marks at a row's end stand on the same line, alone or grouped in a `div` or `span`.
- Table: a column's edge tells a screen reader its width, set by hand or not.
- Button: with a mark before its words, or a mark alone, it stands on the line of the words beside it. It sat up to 3 off.
- Row: a logo and its name stay side by side on a narrow screen. The name wraps instead of dropping under the logo.
- ProviderLogo at the icon size, and Avatar: centered on the capitals beside them in any row set by baseline.
- The same in `@interspan/solid`.

## 0.142.0 (2026-12-23)

- Toolbar: controls on the page's four columns. Each takes one, words at the start and arrow at the end, and a second row stands on the lines of the first. `end` keeps the last column of the first row, for View and Export.
- ControlColumn: the same column in a Heading's `actions` or an app's top bar, for a control and the icon button beside it.
- Filters: `hideClear` leaves out Clear all, where the page has its own.
- Heading: actions stand on the title's first line, however many lines the title or its badges take. Badges that wrap clear the title.
- Heading: a checkbox among actions stands 16 off the buttons. In an app on a phone, actions go two to a row.
- The same in `@interspan/solid`.

## 0.141.1 (2026-12-22)

- PromptBox, Field and Writing: typing stays quick on a long page. Each key restyled the whole page before.

## 0.141.0 (2026-12-22)

- Table: on a desk an app's own table keeps its column names in view under the page's title.
- Table: a last column of menus alone is as wide as a menu. Seven columns fold their extra ones on a tablet instead of crushing words. On a phone each folded value takes a line of its own, and an empty one is left out.
- Table: softer words after a cell's first ones stand on its baseline. While rows load, colored words and drawings go faint with the rest.
- Select: with a mouse it opens the same list as Picker, where the browser can draw one.
- Picker: plain, its label and arrow come up to ink under a pointer.
- Popover and Picker: a list that would pass the column's edge ends where its button ends.
- Callout: in an app its words are label size and its kind is in ink. Its button is 44 high on a phone.
- Page: in a wide window an app's column ends where its bar does, and the room goes to a section's content, not its name.
- Page: the project keeps its slash, and a long name no longer pushes the menu button on a phone.
- Inspector: narrower, with its facts in label size. A section's `name` is optional.
- RadioGroup, Checkbox and Segmented: in an app on a phone, small words in a row 44 high.
- Chart: the labels arrive with the drawing.
- The same in `@interspan/solid`.

## 0.140.0 (2026-12-22)

- `interspan lint` also reads components: a borrowed Interspan class, a class that reaches into a component, an Interspan variable set in place. `!important` fails too. `--overrides` leaves an app's own raw values alone.
- `interspan lint`: a theme for the whole app, under `[data-theme]`, may set `--interspan-color-*`.
- Install: a layer order that makes Interspan's components win over every style in an app.
- Table: `roomy` gives rows of 52, and of 72 where the first cell holds a second line under its name.
- Table: a sparkline beside a figure fills its room, a checkbox in a cell of its own is centered, icons grouped at a row's end line up, and the line for no rows stays in view in a wide table.
- Button: several parts in one label stand side by side. At full width they share the row, with a closing mark at the end.
- Badge: an icon stands on the words' line.
- Heading: in an app on a phone, a picker or a menu beside a button moves the actions under the title. Badges that wrap keep their height.
- Breadcrumb: in an app on a phone, one line with the page and what is above it.
- Stat: trends in one row share a line.
- Tooltip: hidden while a picker or a popover is open.
- Properties: outside an inspector the names take more room, so a longer one keeps to one line.
- Page: an app's menu sets its groups further apart than its rows, and search shows no keys on a phone.
- The same in `@interspan/solid`.

## 0.139.0 (2026-12-22)

- Filters: one row that narrows a page or a table. A field picks one, picks many, takes words, compares, or runs from one number to another. Not set, it says what it lets through ("All projects"). Set, it names itself ("Project Acme") and a cross clears it.
- Filters: from two set, Clear all clears them in one change. Past five fields the rest wait in More filters, found by typing. `value` holds only what is set, typed by its field.
- Picker: `all` makes it a filter, "All providers", then "Provider 3" with a joined cross that clears it.
- Picker: an option's `count` stands quiet at the end of its row and is left out of the closed picker.
- Picker: typing the name of a group finds what is in it.
- Popover: `onClear` joins a cross to its button while there is a value.
- Popover: a Field with `autoFocus` takes focus as it opens, and what is filled in is chosen, so typing replaces it.
- Popover: fields and quiet buttons in it show in dark.
- Picker, Menu and Popover: an open list follows its button when that moves to the next line.
- The same in `@interspan/solid`.

## 0.138.0 (2026-12-22)

- AppFrame: `fit` lets work that draws itself for any width take the canvas's, so a list on a phone no longer scrolls sideways.
- AppFrame and Dock: the panel beside the work grows with the reader's text, up to half the window.
- EmptyState: a row with no drawing takes the whole width on a phone. Its words were in the drawing's column, 64 wide.
- Field: with `hideLabel` and a unit or an icon, the error and the hint sit under the box. They sat above it.
- The same in `@interspan/solid`.

## 0.137.0 (2026-12-22)

- Award: five more pictures: `target`, `star`, `swords`, `heart` and `shield`.
- The same in `@interspan/solid`.

## 0.136.2 (2026-12-22)

- BarChart: bars of an hour or less are labelled on round hours, and midnight names its day. Over many days, only days are named.
- BarChart: every series drawn has its name at the end, also one with nothing in the last bar.
- BarChart: with more bars than there is room to part, they close up into one shape. They used to fade away.
- The same in `@interspan/solid`.

## 0.136.1 (2026-12-22)

- Table: with `fill` and `pin`, the pinned column's name and total stay in view. The rows scrolled over them.
- Table: with `fill`, columns past the end edge fade out there, as every scroll edge does.
- The same in `@interspan/solid`.

## 0.136.0 (2026-12-22)

- Table: `sortable: "descending"` on a column asks for the highest first, for a cost or a length. `true` still starts with the lowest.
- Dialog: a field that opens filled in has its words chosen, so typing replaces them. The cursor stood after them, and an amount of 50 became 50100.
- The same in `@interspan/solid`.

## 0.135.0 (2026-12-22)

- Award: a pixel picture in place of an icon in a black square. `art` picks one of eight: crown, rocket, bolt, pickaxe, trophy, flag, flame, broom. **Breaking**: `icon` is gone.
- Award: `count` is required and sets the level, and the level the color: once, 5 times, 15 times. `progress` shows the level and a square for each time the next one takes. Under a pointer a large one hops once.
- The same in `@interspan/solid`.

## 0.134.1 (2026-12-22)

- AgentWorkspace: a notice above it keeps the tops of its letters.
- The same in `@interspan/solid`.

## 0.134.0 (2026-12-22)

- LineChart, AreaChart and BarChart: `timeZone` counts days, months and hours in a zone such as "UTC", not where the reader is. Without it nothing changes.
- Charts: `format` takes any currency by its code, `{ money: "EUR" }`, in every chart and in Stat, Meter, Slider and Sparkline. "money" is still dollars.
- LineChart: a series can name a `forecast`, a dashed line that goes on from its last value, and a `range` such as p10 and p90, a pale band.
- LineChart, AreaChart and BarChart: `onSelect` also gives the key of the line or part pressed, and the tip sets it in ink.
- LineChart, AreaChart and standing BarChart: `onZoom` gives the first and last rows of a range dragged across the plot, or chosen with Shift and the arrow keys.
- BarChart: lying down, `values` writes each bar's value at its end of the chart, in place of the axis.
- Charts: a day the clocks change on is still a day, so its rows no longer read as hours. Hours under the axis fall on 0, 3, 6 of the clock in every range.
- Stat: `help` says what the label means, under the pointer or in focus. `note` can hold a Link or a <time> when the stat is no link itself. `muted` sets "None" or "—" in gray.
- Checkbox: a small one with `hideLabel` stands in the middle of its row. It sat 5 low.
- Picker, Menu, Popover and Tooltip: they stay off the window's scrollbar, and off the room kept for it while a page is short or held still.
- The same in `@interspan/solid`.

## 0.133.0 (2026-12-22)

- Header: a place's name never breaks onto two lines. A row with no room for its names folds into the menu.
- AppFrame: a title that ends after two lines shows nothing of its third.
- ChatWorkspace: a bar taller than its share of the screen scrolls from its top, so large text never cuts the buttons.
- The same in `@interspan/solid`.

## 0.132.0 (2026-12-22)

- ChatWorkspace: the title and its actions hold the page's edges, so nothing in the bar moves when a panel or a terminal opens. Only the messages and the composer keep the reading column.
- Page: `attention` says what waits in the contents. On a phone or tablet the menu's button wears an orange mark for it.
- Page `secondary`: the row whose address is `nav.current` is marked as the page you are on.
- MessageRunItem `floatingActions`: on touch the marks stand on the footer's line with no box, in place of a boxed bar under every message.
- MessageRun `authorHref`: a linked name looks like any other name, and is underlined under a pointer.
- PromptBox: `error` takes the hint's place, so a message that did not go moves nothing.
- AgentWorkspace `onLatest`: a mark over the end of the work brings back a reader who scrolled away. Nothing moves for it.
- Heading: on a phone a few marks alone keep the title's line. Actions with words still stand under it.
- AppFrame: a title in its bar ends after two lines.
- Row: a Field with `fill` gives the Row its whole width, for a toolbar's search or path.
- Page `app`: a page title stands at one place on every page, in a ChatWorkspace's bar too.
- On touch, a mark that ends a title's line, or stands alone under a message, stands on the edge with its glyph.
- Code `copy` in a Stack is as wide as its code.
- ChatReference: its details are readable on a bubble.
- EmptyState: `suggestions` are a list, one to a line on the title's edge, in place of boxes in a box.
- Row: a plain button's words meet the edge inside a screen, an Inspector or a ScrollArea too. So do a Callout's.
- The same in `@interspan/solid`.

## 0.131.0 (2026-12-22)

- Award: something earned, a filled square with its icon, beside its name and count or alone after someone's name. Not earned yet, it is a line.
- DiffStat: how many lines a change added and removed, then five squares split by their share, for a cell of a Table.
- Share `goal`: the whole is a goal and not a total. The percent goes past 100, and the bar is green once it is reached and orange before.
- Table: a person's name breaks between its words, never inside one.
- Picker: an option's Avatar keeps the whole of its square in the list.
- The same in `@interspan/solid`.

## 0.130.0 (2026-12-22)

- Heading: at the top of a ScrollArea its actions keep their whole height, so the area's edge never cuts a button.
- The same in `@interspan/solid`.

## 0.129.0 (2026-12-22)

- BarChart: thinner bars, two fifths of each step is air, and none is over 40 wide. Dates stand further apart.
- LineChart, AreaChart and BarChart: the grid lines above the base are a step fainter.
- Figures: with `value`, the chosen one is in ink and the others a step softer.
- Share: a row's part of the whole for a cell of a Table, the percent, then a bar.
- Button `current`: words in ink inside a line, the size it was.
- The same in `@interspan/solid`.

## 0.128.0 (2026-12-22)

- Figures: `value`, `onChange` and `label` make them choose what the chart under them draws. Names stand over their numbers on one hairline, and the chosen one's is ink. `still` keeps one that has nothing to draw as words.
- Heading: in an app from a tablet up, `tools` that are pickers alone stand on the title's line, before the actions. A search or a field keeps a line of its own, and on a phone nothing changes.
- Page `header="both"`: the bar's search and the sidebar's card are a line with no fill, so the bar shows through them in light and dark.
- Button `current`: words in ink with no fill. Soft words on a fill read as disabled.
- LineChart, AreaChart and BarChart: a plot with no names at its end runs to the column's edge, where a table under it ends, not 8 short of it.
- Charts: a money axis under $1K writes cents in full: $0.50, not $0.5.
- The same in `@interspan/solid`.

## 0.127.0 (2026-12-22)

- Page `header="both"`: the search stands on the bar, a small field one step before the actions, and no longer in the sidebar. The actions hold their place without it. On a phone it stays in the menu.
- The same in `@interspan/solid`.

## 0.126.0 (2026-12-22)

- Rows: in an app or on a screen a row is a table row's size (13), on a phone too, where it stays a finger high.
- Dialog: in an app on a phone, its buttons keep the size of the words on the page's buttons and stay a finger high.
- Heading: on a phone a button beside an app's or a screen's title is a finger high, also when it was given `size="small"`.
- LineChart, AreaChart and BarChart: when the dates don't all fit, every other one shows, counted from the last. No single date is skipped.
- The same in `@interspan/solid`.

## 0.125.0 (2026-12-22)

- Steps: an item takes `done`. A green tick stands where its number was, and nothing moves.
- Steps: `as="h2"` reads the titles out one level up, for steps right under a page's title. They look the same.
- The same in `@interspan/solid`.

## 0.124.0 (2026-12-22)

- Dialog `kind="secret"`: nothing closes it until the secret is copied. No cross, Done waits, and Escape and the veil do nothing; once copied it closes like any other. Copying the whole value by hand counts.
- Dialog `kind="secret"`: `label` (required) names the secret over its value, which is one line with Copy beside it. `note` is the line under the title. It takes no children, so its one Copy is the one that lets go.
- Button `copy`: `onCopied` runs once the text is on the clipboard.
- Field: a value that can only be read ends in an ellipsis when it is longer than its line.
- The same in `@interspan/solid`.

## 0.123.0 (2026-12-22)

- Table: six columns or more fold until the table has 720, not only on a phone, so a tablet no longer squeezes words to nothing. Under the least its columns need, a table swipes.
- Table: `fold: "named"` writes the column's name before its value, for a value that doesn't say what it is alone ("Created Oct 23, 2026").
- Table: a row with a menu lines its words up from the top, and a plain button in a cell ends on the table's edge at every size.
- Figures, BarChart, LineChart and AreaChart: `loading` holds the old values faint while new ones come, so a new range never stands over old totals.
- Figures: columns keep a width that follows the reader's text size, so numbers don't run together at 200%.
- Dialog `kind="secret"`: takes children, for what to do with the secret next.
- Forced colors: fields, buttons, the current page and the chosen tab keep an edge in Windows high contrast.
- Page: in an app, what follows the title starts at one height on every page. A table's caption there is set as a section's name. In the phone menu, plain actions start where the links' words do.
- Controls and Row: a field's error or hint no longer pushes the button beside it off the field's line.
- Checkboxes, radios, icons and the sidebar grow with the reader's text size.
- Bold words inside any component use the strong weight, not the browser's.
- The same in `@interspan/solid`.

## 0.122.0 (2026-12-22)

- Table: a row's menu is a smaller mark, and open its fill ends where the row's line does. What opens from the end of a row lines up with that edge too, so neither hangs past the table.
- Row: a mark that opens a menu stays inside the row's ends.
- Page: what scrolls under an app's title fades out, as it does in every ScrollArea, in place of a hard cut at a hairline. It fades under every header too, not only over a fixed footer, and in the phone menu.
- Page: an app's bar and title hold still when the page is pulled past its top or end with a mouse or trackpad.
- Command, the emoji grid and a Table with `fill` fade at their scroll edges.
- The same in `@interspan/solid`.

## 0.121.1 (2026-12-22)

- Page `header="both"`: the logo and the sidebar's rows start 16 from the window again. The actions stay on the site's margin.
- EmptyState `place="frame"`: its buttons stand in a row from 400 wide, and are stacked only under that. It was 560.
- The same in `@interspan/solid`.

## 0.121.0 (2026-12-22)

- Command: `sources` are looked up while someone types. Each shows as it answers and can fail on its own, with Try again. The line someone moved to stays chosen while answers arrive.
- Command: a line takes an `icon`, a `detail` after its title and `keys` at its end. `start` names the groups listed before anything is typed. `open` and `onOpenChange` let the page draw its own opener.
- Inspector: `open` makes it a sheet over the page. `onPrevious` and `onNext` step through a list, `loading` holds what is shown while the next one comes, and `actions` stay in view at the foot.
- BarChart: `line` draws a line over the bars, on an axis of its own when it has its own `format`. In a horizontal chart `href` makes each name a link, and `current` marks one row.
- BarChart, LineChart and AreaChart: `hidden` and `onHiddenChange` let a reader hide a series by its name.
- Charts: a tick is written with all the decimals its step needs, so 250 reads 0.25K, not 0.3K. A day counted once is named once.
- Tooltip: `keys` shows the keys that do the same, and `detail` adds a second line. A sentence wraps at a card's width.
- TabLinks: tabs whose views are pages, as real links. A tab's `count` can be words, such as "98+".
- Heading: `badges` beside the title, and `facts` on one line under it.
- Status: a square in the color of what it means, then the words, for a column or running text.
- CopyText: a value in a line or a cell that copies on a click and answers in place.
- ProviderLogo: `colored` draws it in the provider's own color, and `src` with `label` shows any other provider's picture.
- Avatar: `round`.
- Table: a column's edge shows only while it is dragged or has the focus. Nothing in a header answers the pointer.
- The same in `@interspan/solid`.

## 0.120.0 (2026-12-22)

- Page `scope` opens two levels: the workspaces, and beside them the projects of the one pointed at. A phone shows one level at a time, with the workspace over its projects as the way back. From nine projects up, a search finds one in any workspace.
- Page `scope` takes `workspaces`, each with its `projects`, then `current` and `onChange`, both a project. It took a `workspace` and a `project` layer. `ScopeLayer` is gone.
- Button: `current` names the place someone is already in, where the button that leads there stands on other pages: the same size, quiet, and nothing to press.
- Page `header="both"`: the bar stands on the site's margins at both ends, so its logo and actions are where the site's bar has them. The sidebar's rows start under the logo, and one column runs to the bar's end.
- Page `header="both"`: the search is the first of the rows. In a sidebar its keys are two quiet letters, with no caps.
- A group of places with no name leaves no empty line.
- The same in `@interspan/solid`.

## 0.119.1 (2026-12-22)

- Heading: on a phone an app title with a FileButton beside another button puts them under the title, as it does two buttons.
- The same in `@interspan/solid`.

## 0.119.0 (2026-12-22)

- RadioGroup: an option takes a `description`, what the choice means, under its label, and `disabled` for one choice that can't be picked.

## 0.118.0 (2026-12-22)

- Page `scope` with `header="both"`: the workspace and the project stand in the bar beside the logo, as one control, and leave the sidebar. It opens one list, projects then workspaces, with a search from nine up. A layer with one item is its name.
- Page `scope` with `header="side"`: the same control, boxed, over the search. The two pickers are gone, and so are their rows in the phone menu: the control is in the header there.
- Page `header="both"`: the bar and the sidebar share one ground. The logo starts where the rows do, and the actions end where the page does, in one column too. The search stands close under the bar.
- The phone menu shows the search's icon when its places have icons.
- Stepper: in a table its number stands on the row's line.
- Table: a folded control keeps its height, and a table with no column names no longer meets its section's name on a phone.
- The same in `@interspan/solid`.

## 0.117.0 (2026-12-22)

- Table: a row can open a page or a panel (`href`, `onOpen`), unfold to more rows or details (`rows`, `detail`) and answer a right click (`menu`). `{ heading }` names the rows after it.
- Table: `selection` puts boxes at the start of the rows and one over them for all. `footer` holds the totals. `fill` keeps the column names and the totals in view while the rows scroll.
- Table: a column can be `hidden`, and `onResize` lets a reader drag its edge. `paging` takes a page `size`, and `onPrevious` and `onNext` for rows in another order than time.
- Table: nothing in the header changes under a pointer, a sortable name included.
- Checkbox: `checked="mixed"` when only some of what the box stands for is on.
- Picker: `load` finds options as someone types, for a list too long to send, with its own looking, failed and empty states. Options take a `note` (a second line) and a `group`, `action` holds the foot of the list, and `icon` shows a mark alone, as beside a name in a breadcrumb.
- Picker: `variant="field"` stands in a form as a Field does, for a list to search. `allowTyped` takes a name the list does not know.
- Picker: a span `by="hour"` takes a time at each end, `zone` names their zone, and `validate` says what is wrong with a span.
- Dialog: a confirm takes content under its consequence, such as what changes or a field the step needs. `onConfirm` gets what the fields hold, a `FieldError` shows under its field, and Enter never takes the step.
- Properties: `before` shows what a value was, for a change about to be made.
- Stat: a word as its value, a `note` under it, and `href` for the page with its rows. `goodWhen="neither"` keeps a change gray. `previous={null}` keeps the line while loading. A rate now moves in points (−0.8 pts), not in percent of a percent.
- Menu, ContextMenu and Picker: the line between parts runs from edge to edge, and the rows touch it.
- Field: a date's arrow stands at the end of its box again.
- Change: the change on its own, for a table or a chart's head.
- The same in `@interspan/solid`.

## 0.116.1 (2026-12-22)

- Page: an app's titles stand at one place, with actions beside them or none.

## 0.116.0 (2026-12-22)

Every issue from a full audit of the system, fixed.

- Forms: a required Field, Select, date, Checkbox or RadioGroup left empty says "Required" under itself in our own error line and takes the focus, in place of the browser's bubble. A wrong email or web address says so too.
- Phone: outside an app, table rows and their buttons are 16 like the words around them. Two fields in a Row stack when they have no room. Dialog buttons are a finger high. A group in the open menu stands apart from the one before it. Wrapped options stand apart. A form's Controls that wrap keep a part's gap. A Stepper's number is 16, so the browser never zooms into it.
- Table: `hideName` on a column gives a screen reader a name the page does not show ("Actions"). `under` sets a column on its own line on a phone, for a reference's long words.
- Heading: `as` picks the level it is read out at. Actions no longer make the title's line taller, and on a phone the words under it run the full width outside an app. In an app, two buttons or more, or one with larger browser text, stand under the title and its line.
- Button: the bracket variant opens its marks inside its padding, so it never changes size.
- Diagram: words keep their size on a phone and the drawing scrolls sideways.
- Color: placeholder, tertiary, warning, code and chart name colors all read at 4.5 to 1 or more, in light and dark. New role `warning-text`.
- Type: text, spacing and controls follow the reader's browser font size.
- Keyboard: a box that scrolls and holds nothing to focus (code, a diff, a diagram) is a Tab stop.
- Inspector and AgentWorkspace: open at load, they no longer take the focus or hold the rest of the page.
- Page: the account's arrow stands on the sidebar's own edge.
- Tooltip and chart tips: a line, no shadow.
- modeScript is a plain string to a server layout, and createModeScript can be called from one. Read through a client file it could reach the head late and make React draw the page twice.
- One name for one thing, the old names still work: `onChange` on Tabs and Rows (was `onValueChange`), `hideLabel` on Segmented (was `showLabel`), `description` on Avatar, Rows, Inspector and EmptyState (was `detail` or `meta`), `size="large"` on Avatar (was `medium`), `purple` on WorkTag (was `violet`).
- Table: with a larger browser text size a table keeps its words whole and scrolls sideways, in place of breaking names letter by letter.
- Charts: values and dates run from the left on a page that reads from the right too, so each date stays under its point. A Stat's change keeps its sign in front.
- AgentWorkspace: messages and the work between them stand 24 apart, more than anything inside one.
- Sign in block: both fields are required.
- Docs: pages for ArtifactFrame, Avatar, Comment, DiffBlock, EmptyState, ModeSwitch, PromptBar, TerminalFrame and WorkTag.
- The build now measures every block and demo at 1440, 390 and 320, with the phone's menu open.

## 0.115.0 (2026-12-22)

- `createModeScript({ start })`: the head script for a site that opens in a mode of its own (light, say) until the reader picks one. `modeScript` is `createModeScript({ start: "system" })`, unchanged for every site.
- chooseMode stores every pick, System included, so a site that starts light remembers a reader who chose System.
- The same in `@interspan/solid`.

## 0.114.1 (2026-12-22)

- Page: on a phone an app sets its words in three sizes: a 22 title, 16 for a section's name and what is typed, 13 for the rest. Buttons, pickers, switches and lines of words are 13, as its tables are. Controls stay 44 high.
- Avatar: a detail that wraps under its name is the next line, with no gap added. In a table on a phone it always stands there, so rows are one shape.
- The same in `@interspan/solid`.

## 0.114.0 (2026-12-22)

- Popover: a button that opens a small panel of fields, a short list or details. `value` shows what is set, `variant="inline"` is for a "+3" in a line of text. It works in a Dialog, and a Picker or Menu works in it: Escape closes one at a time.
- Toast: `toast({ tone, title })` says how something turned out, from in or out of a component, and `<Toaster />` at the root shows it. Give back the id it returns and the same toast changes, as from loading to done. One action, such as Undo. Three show at once, over an open Dialog too, and F6 reaches them.
- Menu: `checked` for a setting that is on or off, `options` for one choice of several, `disabled`, and `keys` at the row's end. A letter goes to the next row that starts with it.
- ContextMenu: the same menu, opened by a right click, a long press or Shift F10.
- Account items are typed as `MenuAction`: a place, a step or a form, as they already were.
- The same in `@interspan/solid`.

## 0.113.1 (2026-12-22)

- Inspector: section names read as headings, in strong ink over the rows they name, so a name is no longer mistaken for a row. Sections stand 24 inside their rules and 16 under their names. A value that wraps keeps its lines closer than the next row.
- The same in `@interspan/solid`.

## 0.113.0 (2026-12-22)

- Page: `width="column"` for an app of forms and reports. Everything stops at 1008 in the middle of the window, so a form, a table and a chart share their edges on a wide screen. A page title stands at one height with or without a button beside it, and keeps the button on its line on a phone.
- Page: with `header="side"`, the first Tab offers Skip to content. `PageProgress` is a hairline at the top while the next page or filter loads, for links and transitions.
- Table: a column with `fold` stands under the first on a phone, so a row fits instead of swiping. Tables in an app use one text size. A column with no name is read as Actions, and a row's menu mark centers on the row's words. A link in a cell takes a 44 target under a finger.
- Button: `saved` says Saved in the button's own width for a moment after a Save.
- Buttons and pickers in an app are 44 high on a phone wherever they stand, not only in a form. FileButton too.
- Dialog: the top stays put while the words inside change. A press outside no longer closes a form that was written in; Escape and Cancel still do. A secret wraps, so the whole key shows. In dark, fields and quiet buttons in a dialog stand a step off the card.
- CodeBlock: `wrap` breaks long lines.
- EmptyState: `place` (`card`, `page`, `row` or `frame`) says where it stands, and `art` takes a drawing that follows the mode.
- Charts: the first and last date labels stay inside the plot and keep an even rhythm.
- Warning words are darker on light grounds: 5.6 to 1 on white.
- The same in `@interspan/solid`.

## 0.112.1 (2026-12-22)

- modeScript: a light, dark or system choice made in another tab, or in another app on the same domain, reaches this page at once (the storage event), and so does one made while the page sat in the back/forward cache (pageshow).
- Table: a cell holding an Avatar is not trimmed to capitals, so a name whose detail wraps on a phone keeps its room and never runs into the rules. One line keeps a row of words' height.
- Avatar: a detail that wraps under its name sits 4 below it, closer than the 8 between name and detail on one line.
- The same in `@interspan/solid`.

## 0.112.0 (2026-12-22)

- Page: `header="both"` sets the site's header across the window, with the brand, links and actions, and the app's sidebar under it. From 1100 wide the bar has a fluid page's margin and logo, so it stands still between a site and its app.
- Page: `card` puts the workspace in brief at the foot of an app's sidebar and in its menu: up to two figures that lead to where they are read, and the way to the other app.
- Page: `scope` shows the workspace and project an app is in, two lists over the sidebar's search that switch in place.
- Picker: `variant="plain"` for a choice made in a table's row or a sidebar.
- Menu: `variant="primary"` for a filled opener, such as a header's "Get started". `align="end"` lines the list up with the opener's end.
- Button: a link off the site with `newTab={false}` opens in place, so it no longer ends in ↗.
- Page: in an app, what a page holds fades in under its title when it opens.
- The same in `@interspan/solid`.

## 0.111.6 (2026-12-22)

- Field: one focus look. The box takes a hairline of ink however it is reached, by a click, Tab or a dialog that opens on it. The thick gray ring is gone. A Select and a Stepper take the same line, a Select from the keyboard only. A name edited in place does too.
- A field with an error doubles its red edge while focused.
- The same in `@interspan/solid`.

## 0.111.5 (2026-12-22)

- Command: the line under the search field keeps the card's own hairline color while the field is focused. The caret is enough. High contrast mode keeps the system focus indicator.
- The same in `@interspan/solid`.

## 0.111.4 (2026-12-22)

- Focus: a click leaves no ring in an app that keeps the `interspan` class on `html`, as it already left none where the class sits lower on the page.

## 0.111.3 (2026-12-22)

- Checkbox: in a Row, checkboxes share one line. The first stood 4 lower than the rest at a gap of 16, because the rule that joins a column of checkboxes into one list also reached a Row.

## 0.111.2 (2026-12-22)

- Command: only the answers scroll. In a short window the card used to scroll around its list and run past the bottom edge. It now fits the window at any height and the list takes what is left.
- An open dialog or search inside a frame holds the page around the frame still too.
- The same in `@interspan/solid`.

## 0.111.1 (2026-12-21)

- Side menu: the logo, hairline and app switch stand 12 apart, not 16, so an app's name such as "Span-03" reads whole beside a wordmark in the 240 menu.

## 0.111.0 (2026-12-21)

- `npx interspan lint`: strict styling, opt in. Fails where an app's stylesheet restyles a component: a selector that names an Interspan class or an element a component draws (button, input, td, label…), a declaration that sets an Interspan variable, or a raw px, rem, color or duration. Skips copied Interspan source. Nothing runs it unless an app adds it to its build, so it blocks no one else.
- Controls in an app's named section span the section, as a table beside them does, so a field's Save ends where the table ends on a wide page. A narrow column is unchanged.
- Table: a button in a cell keeps its whole word. On a phone the column grows, or the table scrolls, where "Remove" used to read "Re…".
- FileButton: stretched by its layout, as in a column of equal buttons, the button fills it like a Button does.
- Interspan's own value lint and `interspan lint` share one list of raw values.

## 0.110.4 (2026-12-21)

- Focus: a click never leaves a ring. A menu, picker or dialog that hands focus back after a click or Escape no longer outlines its opener, in Safari or anywhere else. Tab or an arrow key brings the ring back. modeScript notes which one moved focus last, so apps that already run it get this with no change.
- The same in `@interspan/solid`.

## 0.110.3 (2026-12-21)

- ProviderLogo: every logo reads at one size. A mark as tall as it is wide (OpenAI, Gemini, Claude Code, Codex) keeps a margin in its square, so it no longer looks larger than a wide one (Anthropic, Meta), which still fills the width.
- The same in `@interspan/solid`.

## 0.110.2 (2026-12-20)

- Give message actions their own space beside the timestamp and reply count. Keep activity focus inside the disclosure and align agent marks when the model is unknown.
- Contain pointer targets in dense groups. Align list rows with their headings and preserve keyboard focus at scroll edges.
- Fit long labels, dialog titles, inspectors, pickers and tooltips to the available space. Respect zoom and right-to-left anchors.
- Keep keyboard focus clear of pinned headers and release tall headings in short windows.
- Keep checkmarks, arrows and close controls visible in forced colors.

## 0.110.1 (2026-12-20)

- Keep a single divider below Command search when a host header outlines focused controls. High contrast mode keeps the system focus indicator.

## 0.110.0 (2026-12-20)

- Rename a navigation item or heading in place. Double click or press F2 to select the name. Enter or leaving the field saves it. Escape cancels.
- Keep the mobile menu open while editing its rows and show save errors beside the draft.

## 0.109.0 (2026-12-20)

- Let headers grow for tall children and keep wordmarks and text descenders visible in narrow sidebars.
- Keep composer buttons inside their own hit areas and give touch controls more room.
- Add compact agent marks for Claude Code, Codex and Antigravity. MessageRun and Select can show a mark while retaining the accessible name.
- Add an optional floating message toolbar, compact reaction counts with a personal check, custom emoji icons and a reply preview that links to the original.
- Group menu actions and align their icons. Destructive actions can use the danger color.

## 0.108.2 (2026-12-19)

- Increase contrast for status badges and form placeholders in both light and dark mode.
- Keep the link icon on the first line of a chat reference when the title wraps.

## 0.108.1 (2026-12-19)

- Align the author with the message text. Pair the provider icon with the model. On small screens keep source and time together on the second line.
- Fit action menus to available space. Give narrow issue titles two lines and show the edge of the next board column.
- Keep the full Reply touch target inside narrow conversations when a tooltip wraps the button.

## 0.108.0 (2026-12-19)

- Add WorkBoard for grouped issue lists and boards with keyboard navigation and drag or menu moves. Use WorkTag for shared colored labels.
- Add an optional create button to navigation group headings in the sidebar and mobile menu. Each link can open its own actions menu or respond to double click and F2 for renaming.
- Group the provider, author and model before the source and timestamp. Keep message actions aligned in narrow panels. Compact the desktop reply and reaction controls while retaining touch targets.

## 0.107.2 (2026-12-18)

- Keep a person’s initials visible until their profile image loads. Missing and broken images keep the same fallback.
- Keep keyboard focus inside controls. Wrap long links and fit labels and actions inside narrow workspaces.
- MessageRun can show a model icon and a source label beside the author.
- Leave space for the conversation on short screens and keep Send accessible while drafting.

## 0.107.1 (2026-12-18)

- Mark the current row in a list that opens a panel. Keep chat headings on the same edge as the conversation and allow long composer labels to shrink.
- Fade in docked inspector content and skip command and dialog transitions when reduced motion is on.

## 0.107.0 (2026-12-18)

- Allow search beside the sidebar title and a person’s avatar at the start of a row.

- Add EmojiPicker with quick reactions, keyboard navigation, search and categories in React and Solid.
- Keep thread links visible alongside message actions. Avatar and MessageRun accept profile images with initials as fallback.
- Add a live preview slot to PromptBox. Show unread activity with a square and a screen reader label.

## 0.106.2 (2026-12-18)

- Keep the Inspector open when Escape closes a nested dialog. Tab stays in the dialog until it closes.

## 0.106.1 (2026-12-18)

- Click or tap the empty space inside PromptBox to focus the text field. The toolbar and attachments keep their own actions in React and Solid.

## 0.106.0 (2026-12-18)

Unread activity and chat controls

- Badge accepts the unread tone in React and Solid. A blue square accompanies the visible label. Navigation and Rows emphasize the unread title.
- Hero and reply composers, action buttons and outgoing messages use the same corners as the rest of the app. The default is square.
- Pointer targets stay inside the message action row on both sides, including when controls wrap. An icon menu gains a fill on hover, keyboard focus and while open.

## 0.105.0 (2026-12-18)

- An app works at the small size. In a Page with layout `app` or `screen`, a Field, Select, Form, form Dialog, Checkbox, RadioGroup or Switch given no `size` is small (32), as its buttons already are, so a signed-in app no longer mixes 44 fields with 32 buttons. On a phone they keep a finger's height, as groups do. A `size` given still wins, and every other page (a site, a door, a docs page) keeps large.
- The same in `@interspan/solid`.

## 0.104.2 (2026-12-18)

PromptBox marks focus once

- Focusing the text area by keyboard, pointer or on page load changes the existing border. Tabbing to an action highlights only that action.

## 0.104.1 (2026-12-18)

Command search and chat prompts

- Command preserves the current results while it fades out. Reopening starts with an empty query and the first option selected.
- Pressing the shortcut again closes the active search even when it opened inside the phone menu. Escape dismisses one layer at a time and the menu keeps the page still. Following a header link also dismisses the menu.
- PromptBox uses the outgoing message radius for the hero and ChatWorkspace composers and their icon buttons. Other prompts keep the default surface radius.

## 0.104.0 (2026-12-18)

One line under a held top

- Page: a held app title whose tools end in Tabs shows only the tabs' rule, not a second hairline under it.

## 0.103.0 (2026-12-18)

Sidebar actions, row statuses and outgoing messages

- Rows in React and Solid keep counts and badges on the same edge. A stacked list moves them back beside the titles when space returns. Set `compact` to shorten long secondary text before stacking.
- A single plain or secondary sidebar action lines up with Search and navigation. Command, HeaderLink and SecondaryLink accept optional icons. The Page registry includes the sidebar stylesheet.
- MessageRun aligns rounded outgoing bubbles to the end of the conversation. Use `hideAvatar` to keep just the linked author or `hideSender` to leave the speaker label to assistive technology. Hover actions no longer reserve empty rows.
- Heading reserves space for its buttons even inside a clipped workspace toolbar.
- Menu and FileButton accept icons with accessible names. ChatWorkspace rounds the prompt to match outgoing messages.
- ToolChain keeps disclosures aligned and wraps long details on narrow screens.

## 0.102.0 (2026-12-18)

An app holds its top

- Page: in an app layout, the page's title (Heading display) stays where it rests while the work scrolls, from a tablet up, with a hairline once the work passes under it. On a phone it scrolls away.
- Heading: `tools` holds a page title's filters and search on lines under the title, so they hold with it. React and Solid.

## 0.101.0 (2026-12-18)

One size per surface

- Tokens: each level's size is one token, `--interspan-text-<level>`, which the surface writes: fixed on an app or docs page, following the window under Page fluid, smaller under the desktop width and on a phone. The `--interspan-font-*` shorthands read it, so a component and a utility on one surface are always the same size. Nothing renders differently.
- README: map Tailwind's scale to these tokens in `@theme inline`.

## 0.100.0 (2026-12-18)

Reading and responding while inspecting a conversation

- ChatWorkspace keeps the transcript and composer together beside a desktop inspector. Full-screen inspectors contain keyboard focus and restore access on close.
- MessageRun supports linked authors. ToolChain can group activity under a summary and distinguish steps with no recorded outcome.
- Dialog respects roving focus. Menu keeps keyboard choices in view. Picker has larger touch targets. Disabled actions use a quiet surface and FileButton supports pending uploads.
- ArtifactFrame accepts an inline document with an empty sandbox for static previews. React and Solid share these changes.

## 0.99.0 (2026-12-18)

One size per level

- Type: on a phone, body and reading text are 16, the input's size (were 15). A field's words, a large button's, a paragraph's and a list's are one size, and a field never reads larger than the words around it.
- Section: in an app settings group, every item (a field's words, a button's, a segment, an option, a table's row, a line of words) takes the group's control size: 13 on a desktop, 16 on a phone. Labels and column names stay at 13. On a phone a section's name is the heading's 18, over its items (was 15, under the fields at 16).
- Sign in: Continue with Google and Continue are one size on a phone (were 15 and 16).
- Callout and Pager: the kind and the Previous or Next label stand a label's step (12) over what they name (were 8).
- Skill: one size per level; a parent never reads smaller than what it holds, except a number made to be the hero; on a phone body is the input's size. `measure` checks every block at 1440 and 390.

## 0.98.0 (2026-12-18)

Conversations with fewer lines

- ChatWorkspace: a centered transcript and matching fixed prompt, without the toolbar and footer separator lines of a canvas editor. It keeps AgentWorkspace's viewport, scrolling and inspector focus behavior.
- MessageRun and MessageRunItem: consecutive messages under one speaker identity. Avatar identity is separate from the displayed name. Open turns, optional quiet human bubbles and inline timestamps use space instead of borders.
- ChatReference: a compact linked thread, artifact or file inside a conversation, without a surrounding card.
- Inspector sections and headers use 16 of padding, with 12 between a section name and its content. Sidebar navigation groups use 16 between groups. A divider no longer comes with a full extra section's worth of space.
- Nav items can carry a compact readable status badge beside their label.
- Form gains an optional compact density with fields and actions 16 apart. List gains a plain variant with no marks, rules or insets and items 8 apart. Existing spacing and variants stay unchanged.
- React and Solid parity, registry, docs and responsive chat examples.

## 0.97.0 (2026-12-18)

An agent workspace that stays on screen

- AgentWorkspace: a new AppFrame composition with a prompt held below its scrolling work, a quiet status line and an optional Inspector. The transcript fits its viewport on a phone. A containing Page with layout="screen" fills the window at every width. Existing AppFrame and Page screens keep their behavior.
- `fit="screen"` lets a terminal or preview fill the work region. `canvasRef` exposes the work viewport while apps own scroll-follow and history policy.
- React and Solid components, registry, docs and measured responsive examples.

## 0.96.0 (2026-12-18)

Agent composer and code diffs

- PromptBox: a framed multi-line agent composer with a top strip for attachments, a quiet context strip, a toolbar at its foot (`leading` and `trailing`), a slot for `@` and `/` menus that is never clipped, and a keyboard hint hidden on touch. Its frame is a hairline, never a shadow, and focus from the keyboard rings it as it rings a Field. It is `rows` tall at least (1, or 3 for `hero`), then grows with what is written up to a cap: by CSS `field-sizing` where the browser has it, measured where it does not.
- DiffBlock: a unified diff on CodeBlock's wash. An added or removed line keeps the wash, with a rule at its start and its mark in green or red; nothing else is tinted. The head is CodeBlock's title row: the path, the counts (+12 −4, read out as “12 lines added, 4 removed”) and Copy. `compact` caps its height and scrolls, `full` shows every line.
- The same in `@interspan/solid`.

## 0.95.0 (2026-12-18)

A button that waits

- Button: `pending` while its action runs. A ring turns where the words were, centred, and presses do nothing; the button keeps its size, place and resting fill, so the button beside it never moves. Not on a link or a copy button.
- Dialog: confirm and submit buttons turn pending while their step runs, in place of a gray disabled fill.
- Token: `--interspan-duration-spin`, one turn of the ring.
- Skill: a running button never swaps its words for Saving, and nothing beside it moves.
- The same in `@interspan/solid`.

## 0.94.0 (2026-12-18)

An admin sidebar

- Nav: a page can lead with an `icon` (16, in the row's ink), and a folder too. In an app's sidebar the words start after the icon's room on every row.
- Nav: a page can hold pages under it (`{ name, href, items }`). They show under it while you are on it or one of them, start on its name's edge and, with icons, stand beside a hairline down the icon's middle. The page holding the one you are on is in ink, unfilled: only the page you are on is filled.
- Focus stays inside every sidebar row, its sub-pages included, so a row under the pointer never paints over the ring.
- Header: on a phone the menu button, and the focus ring round it, were cut at the header's edge. The header clips a margin out now, so neither is cut and the header still never scrolls sideways.
- Blocks: Admin sidebar, a console's pages with icons in sections and a page holding pages.
- The same in `@interspan/solid`.

## 0.93.0 (2026-12-18)

A slider shows its value

- Slider: `format` (count, money, percent, duration, as Meter takes) shows the value after the track, a label's step off, in a Meter value's type and a width kept for the longest value, so the track never moves as it changes. A count keeps the step's decimals. Settings, Review and the playground use it in place of a value in the label or a loose text beside the slider.
- Blocks: API keys' Revoke asks first, in a danger confirm.
- Skill: a row action that cannot be undone is plain in the row and danger in its confirm; items that can wrap stand further apart than an item's own lines; a moving value sits beside its control, never in its label.
- The same in `@interspan/solid`.

## 0.92.0 (2026-12-18)

Agent workspaces and reviews

- Avatar: a square monogram for a person, an agent, or the system. Agents sit in inverse ink, people on a quiet wash, and the system in a dashed hairline, so turns read apart at a glance.
- EmptyState: a hairline canvas with a title, description, action, and clickable starter suggestions for a fresh screen or thread.
- Message: one turn in an agent conversation, carrying an Avatar, an optional `tag`, metadata, and quiet hover actions. Human turns sit on a wash with an ink rail; agent turns sit open; system notices wear a dashed rail.
- ToolChain: a hairline list of tool calls, thoughts, or intermediate steps with status dots (`running`, `done`, `error`, `pending`), built on `<details>` so steps open without scripts.
- PromptBar: a composer container that sticks to the foot of a thread over a hairline, with slots for attachments, actions, and keyboard hints that hide on touch screens.
- TerminalFrame: a square hairline frame for an embedded terminal canvas, with an optional drag grip, key bar, and status line.
- ArtifactFrame: a sandboxed preview frame for agent artifacts (HTML pages, reports, prototypes), with a hairline empty state before a source loads.
- Comment: a review comment anchored to an artifact or diff, with an optional spot quote, status badge, hairline-indented replies, and actions.
- The same in `@interspan/solid`.

## 0.91.0 (2026-12-18)

A label stands further off than what it names

- Gaps: three tokens every component reads, `--interspan-gap-item` (8), `--interspan-gap-label` (12) and `--interspan-gap-part` (24). A label stands further from what it names than the lines it names stand from each other, and parts stand further apart than either, so a field, a list, a slider and a bar under one another keep one rhythm.
- Labels: every label stands 12 over what it names (was 8): Field, Select, Stepper, OneTimeCode, Slider, Meter, Progress, RadioGroup, Segmented `showLabel`.
- RadioGroup and Checkbox: a list's lines stand 8 apart, mark to mark (a line every 24, was 28 with a mouse and 44 on touch), closer than its label over them. Lines touch, so each is a 24 high target.
- Progress: the key stands a label's step under the bar and its lines 8 apart, closer than the key to the bar.
- Hints and errors stay 8 under their box, closer than the label over it.
- Heading: a page title stands 40 over the first part it heads (was 24, the same step as the parts under it), in apps and doors: sign in, API keys, plans.
- Section: in an app, words over a Row of buttons are the buttons' label, 12 over them, not a part 24 off.
- Grid: under the desktop width, rows of stats stand 24 apart (was 16), twice what a stat holds inside.
- Blocks: Settings' Delete workspace is a danger button, as its confirm is. Dashboard drops the one sparkline that repeated the chart under it.
- Skill: the Proximity rules name the three tokens, and a label is never closer than the lines it names; new rules for a page title over its parts, words over buttons, rows of small groups, and danger for what cannot be undone. `measure` checks labels at 12, notes at 8 and a list's lines at 8.
- The same in `@interspan/solid`.

## 0.90.0 (2026-12-18)

- Round corners, by choice: `data-shape="round"` on `html` rounds buttons, fields, selects and tracks by 6, what floats (dialogs, menus, pickers, tooltips, a chart's card) by 8, and small marks (checkboxes, switches, badges, slider thumbs, days, code chips) by 4. Set it on any element to round only what is inside. A box inside a track keeps the track's curve. Square stays the default.
- Tokens: `--interspan-radius-surface` and `--interspan-radius-mark` join `--interspan-radius`, and `shape` in tokens.ts holds the round values.
- The same in `@interspan/solid`.

## 0.89.1 (2026-12-18)

- RadioGroup and Checkbox: a list's marks stand 12 apart with a mouse (a line every 28, was 32), its label 8 over the first mark and what follows 24 under the last: 8, 12, 24, each a clear step, as Carbon and the Mac lay out their lists. The app section's small lines take the same 28. A checkbox after a checkbox is the next line of one list, whatever gap the Stack or Form gives. On a touch screen a line keeps a finger's height and the list keeps that room round it, so what follows still stands further off than its lines.
- Skill: the ladder's list step is 12 (8, 12, 24, 40, 64), and a list's label stands closer than its lines.
- The same in `@interspan/solid`.

## 0.89.0 (2026-12-17)

- BREAKING: VideoBar's play shows a key only when the page passes `playKeys` (Space, K, any shortcut it binds). It no longer shows Space on every bar.

## 0.88.0 (2026-12-17)

What belongs together stands together

- Proximity: a part's own gaps are always smaller than the gap around it, and a label stands 8 from what it names, measured between what is seen. `measure` now fails a build that breaks either, on every block at a desktop and a phone width.
- Slider: the label stands 8 over the thumb, as a field's label over its box, instead of 28 over the track. The control keeps its small height for rows of controls; the room the thumb does not fill is given back above and below.
- Meter and Progress: the bar stands 8 under its label and amount (was 12), and a Progress key 8 under its bar (was 16), closer than the key's own lines.
- Checkbox: stands as far from what is around it as a field does, measured from its box, and a checkbox after a checkbox is the next line of one list, 32 apart like a RadioGroup's options, whatever gap the Stack or Form gives.
- Stack, Row and Form keep their gap in `--interspan-gap`, so a part can read what it stands in.
- Section: in an app, a named section lays out its own parts 24 apart, as Form does its fields. A page puts fields, tables, buttons and notes in it without a Stack and never picks a gap. Under the desktop width the name stands 16 over its parts, closer than they stand to each other.
- Segmented: `showLabel` shows its label 8 over the options, as a field's: a setting in a form, not a tool in a toolbar.
- Grid: a row of stats stays two to a row under the desktop width, a gutter apart, never one tall column.
- Skill: a new Proximity part, seven rules: the ladder of steps (8, 16, 24, 40, 64), labels and notes at 8, lists closer than what is around them, containers that lay out their own parts, and gaps measured from what is seen.
- Command: a line's trail and what Enter does share one place at its end, so every line ends on one edge; the chosen line shows what Enter does there.
- AppFrame: a toolbar's Heading takes its switches as `actions`, so they sit on the title's line, not its description's (Runs board, AppFrame example).
- Blocks: Pricing names its questions as a section of their own, so they no longer read as more of the plans. Settings drops every hand-picked gap; Verify takes a Form, so its button stands 40 under the code and the new code link 24 under the button, as on Sign in; Pricing sets the price and its period on one line.
- The same in `@interspan/solid`.

## 0.87.0 (2026-12-17)

Settings that line up

- Section: in an app, named sections are settings. The first stands a section gap under the page title, not glued to it. Each part stops at a field's width (672), so fields, tables and buttons end on one edge. Every control in it (fields, selects, buttons, choices) takes the small size and its words the label size, whatever size each was given, so one column never mixes 44 and 32 high controls or 15 and 13 point words. A table there shares its first column's room with the others, so a name and an email stay on one line.
- Row: a Row holding a Field or a Select is one line of controls, as Controls is. The field takes the room, a button beside it takes the field's height and words, and the line ends where a field alone would.
- Section: a part that opens with a row of controls (a Segmented, a button) rises so their words share the name's cap line, as a field's label does.
- On a phone a settings group is a finger's height throughout: every field, button and Segmented in it is 44 high with the phone's input size, so a Save beside a field and a button on its own line match. Words keep the body size there.
- Header: a row its parts outgrow for a moment (fonts arriving, wider text on another system) no longer scrolls the page sideways before it folds into the menu.
- The same in `@interspan/solid`.

## 0.86.1 (2026-12-17)

- Table: a pinned column is painted with the ground it sits on: the page's background, a Dialog's inside one, or `--interspan-ground`, which a host page on a background of its own sets once. It was always the page background, so on another ground it showed as a strip. The line that stands for no rows is never pinned.

## 0.86.0 (2026-12-17)

What a marketing site needed once its Tailwind kit was gone

- Switch: on or off, at once, for a setting that applies as it changes: billed yearly, a kind of cookie. It is a Checkbox's line with a track for the box: a quiet gray track when off, the ink fill when on, and a square thumb that slides from one end to the other. A choice sent later with a form is still a Checkbox.
- Field takes an `icon`, a mark inside the box before the words, as a search's magnifier, at the size of a button's mark for the field's size. It goes with a unit after the value, not before.
- Field passes `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, `aria-autocomplete`, `enterKeyHint` and any `data-*` attribute on to its input, so a search that suggests as it is written is read out as one. Its own `aria-invalid` and `aria-describedby` still win. A date field takes none of them.
- Picker options take an `icon`, as a provider's logo. When one option has a mark, every row keeps its room, so labels start on one edge. Picked in a kind one Picker, the mark leads the closed picker too.
- Table: a column can be `sortable`; its name is a button that asks the page for a sort through `onSort`, and the page passes `sort` back. The sorted column gets `aria-sort` and a mark that hangs outside its name, so no name moves. A column's `hint` shows in a tooltip on its name. A `wide` column takes the room left over.
- Table: `state` puts one line across the table in place of the rows (none match, or they failed to load, with Retry). `loading` marks it busy: rows in view go faint and keep their place, and with none the body stays blank at the state line's height.
- Mode `background="none"`: the mode's colors without its background, for controls on footage or a dark band.
- The dark tokens now apply on html itself when the mode is set there, so a page's own CSS outside an Interspan element reads them too.
- Callout takes an `icon` before its word, in the tone's color, and passes `data-*` to its root.
- Button passes `aria-busy` and `aria-live`.
- FileButton names what was chosen beside it, the file's name or "3 files", in label text on one line. Give `files` when the page owns them (dropped on a Dropzone, or cleared after an upload).

## 0.85.0 (2026-12-17)

Buttons as tall as the fields beside them

- BREAKING: Form sets one size for its fields and its buttons, `size`, large unless given. A Form's Save or Continue is now as tall as its fields; it was small by default under large fields. Its note keeps its own size, in label text. `size="large"` on a Form's buttons and fields can go.
- A form Dialog's fields and buttons are large together. Confirm and secret dialogs, with no fields, keep small buttons.
- Controls and Form share one size rule: inside a group a control takes the nearest group's size, whatever it was given. A Controls inside a Form takes the Controls' size.
- A button's icon, an icon-only button's width, a field's unit and a text area's padding follow the group's size too, and a plain button at a row's end hangs by its padding at either size.

## 0.84.2 (2026-12-17)

- Form's note ("Have an account? Sign in") is set in label text, secondary, so it never reads bigger than the buttons above it. It was in body text, larger than a small button's label.

## 0.84.1 (2026-12-17)

- A Dialog's focus starts on the first field it can take: a hidden or disabled input is passed over, so focus never falls back to the cross.
- Dialog docs: outside a Page, hold the Dialog in Mode for its type, focus ring and colors.

## 0.84.0 (2026-12-17)

Docs sites

- `interspan/docs` (and `@interspan/react/docs`) is the layout of Respan's docs, for any docs site on Next.js. `DocsShell` puts the docs sets in tabs under a bar with search in its middle, the open set's pages beside the text (as folders, as named groups, or one section at a time) and the actions at the bar's end. `DocsPage` sets a page: its title with Copy page, the text, a contents rail that opens the part being read, the pages before and after, and an end line with the site's places elsewhere. An endpoint's page reads its OpenAPI spec and stands a request panel beside the text. `docsComponents()` renders Markdown and MDX (Steps, Tabs, Note, Tip, Warning, Accordion, Cards, Frame) with Interspan's parts; `readSummary()` reads a GitBook SUMMARY.md into a sidebar. Its stylesheet is `docs/style.css`.
- Docs code: pass `highlight` from `/highlight` and `drawDiagram` from `/diagram` to `docsComponents()`, and every fence is colored and every ```mermaid fence drawn, on the server. Tabs of code color each tab. Without them, code stays plain.
- Prose: Markdown inside a component (a step, a tab, a callout) reads as prose again.
- Steps: their rules reach only their own items, so a list inside a step keeps its own bullets.
- Page: a folder's arrow turns for its own folder only.
- Command: two items with one title keep their own keys.

## 0.83.0 (2026-12-17)

An app's sidebar, and the mode as a setting

- BREAKING: `modeSwitch` is for a site's header only. With `header="side"`, or an `app`, `screen` or `door` layout, it is a type error: an app keeps the mode in its Settings, and its sign in shows none.
- `ModeSetting`: System, Light or Dark, for an app's Settings. Everyone starts on System. `chooseMode("system")` goes back to following the device, and `useModeChoice()` reads the choice. `modeScript` now follows the device as it turns light or dark while the choice is System.
- Sidebar: `apps` moves beside the logo, where the name stood. The app you are in, by name, opens a menu of the apps: this one ticked, the others ending in ↗ and opening in place. Two rows under the brand become none.
- Page `secondary` (with `header="side"`): rows that leave the work for a moment, such as Docs, at the sidebar's foot above the account. One off the site ends in ↗ and opens in a new tab. Under the desktop width they sit in the menu before the account.
- The account is the sidebar's last row, the whole width, with nothing beside it.
- The same in `@interspan/solid`.

## 0.82.0 (2026-12-17)

Colored code and diagrams

- `highlight(code, lang, theme)` from `/highlight` colors code with Shiki, on the server, at build time or in the browser. Pass what it returns to CodeBlock or CodeGroup where a string went. Optional: install `shiki` to use it; nothing else changes.
- The default theme, `interspan`, takes its colors from the tokens: keywords purple, functions and constants blue, strings teal, comments and punctuation in the grays. It follows the mode. Any theme from shiki.style/themes works too, one for both modes or a light and dark pair, and the block takes its wash and ink.
- A language Shiki doesn't know, and `text`, stay plain, so any code fence can go through it.
- `Diagram` with `drawDiagram(code)` from `/diagram`: a Mermaid diagram (flowchart, sequence, state and the rest), drawn to SVG without a browser, so it reaches the page finished. Its colors are the system's, in both modes. Optional: install `mermaid` 13.
- The same in `@interspan/solid`.

## 0.81.0 (2026-12-17)

- Page `apps` (with `header="side"`): the apps one sign-in reaches, such as a model's console and a gateway, as rows under the brand. The one you are in is in ink; each other ends in ↗ and opens in place. Under the desktop width they lead the menu.
- Page `account`: who is signed in and what the account does. At the sidebar's foot a row with the name, beside the mode switch, opens a menu above it; under the desktop width the name and its rows close the menu.
- Menu items take `form`, the id of a form on the page to submit, for a Sign out that posts to the server.
- Sidebar: a plain button among the actions hangs, so its words start on the edge the brand, places, groups and foot share.

## 0.80.1 (2026-12-17)

- A Dialog placed right after an app page's title opens in the middle of the window again. The title's 16 pull toward what follows it had landed on the dialog, which sat 12 above the window's top; it now lands on what follows the dialog.

## 0.80.0 (2026-12-17)

SolidJS, and one package per framework

- `@interspan/react` and `@interspan/solid`: the same components, charts, props and stylesheet, one package per framework. Each carries its own `style.css`, fonts and `/charts`. Rendered side by side, React and SolidJS are pixel for pixel the same.
- `@interspan/solid` is for Solid 1.9. Under the `solid` export condition it ships its JSX, so SolidStart and vite-plugin-solid compile it with the app for the server and hydration; other bundlers get it compiled for the browser. Hooks are Solid primitives: `createMode`, `createMono`, `createCopy`.
- `interspan` keeps `interspan/pages` and `npx interspan add` working. New projects install `@interspan/react`.
- The three packages are released together, at one version. `npm run typecheck` fails when the SolidJS components stop exporting what the React ones do.
- Dialog `kind="held"`: a card the page holds open until something changes, such as an account without access over the app it can't use yet. No cross; Escape and the veil do nothing (a second Escape that a browser forces through opens it again). Its own `actions` are the only way on, and it takes no `onClose`: the page closes it with `open`.
- Rows that choose or open: when a list stacks, a row's brand mark centers on the title and detail, as on one line, not on the trail under them.

## 0.79.0 (2026-12-17)

- Button: words whose `href` leaves the site end in the ↗ Link draws; the page never types it. Not with a `rightIcon`.
- `newTab={false}` opens a link off the site in place, such as a switch to another app of yours. Left out, off-site links still open a new tab.
- Rows that choose or open: the detail asks for its room too. When the title, the detail and the trail can't share a line, the trail and badge drop under the detail, so a row's question is never cut to two words. When one row needs this, every row in the list does it, so the list keeps one rhythm. Only words longer than the whole row are cut.

## 0.78.0 (2026-12-17)

- Button: `icon` on a button with words is now `leftIcon`, and `rightIcon` puts a mark after the words (an arrow, a chevron). Breaking: rename `icon` to `leftIcon` on buttons with words. A button with a mark alone keeps `icon` and `label`.
- LinkCard: the logo centers on the name and its line together (on the name alone when there is no line), and the name is set strong.
- Table: a cell holding words larger than the row's own (display, title, heading, lead) grows its row to hold them, so they never run into the rule above. Its baseline stays the row's.
- Segmented is never wider than its options, even in a row or column that stretches its parts. The docs showed it full width.

## 0.77.0 (2026-12-17)

- Page `layout="door"`: one task alone (sign in, sign up, verify, early access). Its Narrow stands in the middle of the window, not under the header, and the page is always fluid, so the logo and the door keep the site's scale when a reader comes in from it. A door taller than the window starts under the header and scrolls.
- Rows that choose or open: the title never gives way to the trail. When the row can't hold both on one line, the trail and badge drop under the detail, on the title's edge.
- Rows that choose or open take `brand`: a BrandMark leading the row, such as the channel it came from. Rows without one keep its room, so titles stay on one edge.
- ScrollArea leaves room for rows that choose or open, so their hanging fill and keyboard ring are never cut.
- Blocks: Sign in and Verify use the door.

## 0.76.0 (2026-12-17)

- Narrow is a door: 416 wide at any window width (the screen's width on a phone), so a sign-in's fields and button never stretch on a wide screen. Before, it took a third of the page.
- `BrandMark`: google (its own four colors, for Continue with Google), github, x, linkedin, youtube, reddit and instagram (the text's color), sized like ProviderLogo.
- Separator `label`: a word between two hairlines, such as "or" between two ways to sign in.
- Blocks: Sign in offers Continue with Google, then "or", then email and password. Verify is the same door: Page layout app, Narrow, Heading.

## 0.75.0 (2026-12-17)

- Rows that open: give each item an `onOpen` (and an `id`) and the list a `label`, and every row is a button that opens something in place, such as a dialog, with the same second line, count and badge as rows that choose. `RowOpen` is exported.
- Rows that choose or open hang their fill 8 past the column on both sides, so titles sit on the column's edge with the text around them.
- Grid `views`: one name per Cell. Under the desktop width one Cell shows at a time, picked by a switch over it; `view` and `onViewChange` hold it, such as to show a detail once a row is chosen.
- Dialog: focus never starts on the cross. Views start on the open view's tab; a dialog with nothing to press holds focus itself, with no ring.

## 0.74.0 (2026-12-17)

- Inspector without `onClose` stands open in a column of the page: no cross, Escape does nothing, no panel edge, and its text starts on the column's edges with its title on the top line of the column beside it.
- Link and a Button with an `href` take `download` (true, or the file's name), `newTab` (a page of this site in a new tab) and `prefetch` (passed to the LinkProvider component, for Next.js Link). A download is always a plain `a`. `LinkOpening` is exported.

## 0.73.0 (2026-12-17)

- Rows that choose: give `label`, `value` and `onValueChange` instead of links, and each item a `value`. The chosen row is filled and in ink, like the sidebar's current place; a row can carry a second line (`detail`), a count (`trail`) and a `badge`. It is a listbox: one Tab stop, Up, Down, Home and End move the choice, and the chosen row stays in view. Long titles end in an ellipsis.

## 0.72.0 (2026-12-17)

- Dialog `width="page"`: six modules of the grid (1008), for a brief of its own.
- Dialog `description`: one line under the title, label size, 12 below it.
- Dialog `views` (task kind, in place of children): tab names held in the head while the open view scrolls under them.
- Tabs `scroll`: the names hold still and the open panel scrolls under them, in a box of fixed or capped height. `TabsProps` is exported.
- Fix: in dark, a dialog or menu sits between the page and a quiet fill again (`gray-2` 70% into `gray-1`), so code and secondary buttons show on it. 0.70.0 had put both on `gray-2`.
- ScrollArea: trimmed text at the end of a region no longer makes it scroll by a few pixels with a fade; only boxes that run past the edge count.

## 0.71.0 (2026-12-16)

- `FieldError`: a form dialog's `onSubmit` throws `new FieldError({ email: "Already a member" })` and each message shows under the field of that name (Field, Select, OneTimeCode), red edge and all. The dialog stays open with no line over the buttons, focus goes to the first refused field, and writing in it takes the message away.
- Dialog docs: in Next, pass a `redirect()` on with `unstable_rethrow` so the dialog stays held while the page leaves.

## 0.70.0 (2026-12-16)

- One palette. Colors are written in one place: `gray-1` (the page) to `gray-9` (the ink), `black`, `white`, the hues `red`, `orange`, `green`, `blue`, `teal`, `purple`, `pink`, `brown`, and the providers' own colors. Dark mode changes the palette only.
- Every role points at the palette or mixes two of its colors (`color-mix(in oklch, …)`): `bg` is `gray-1`, `text` is `gray-9`, `border-strong` and `focus` are `gray-6`, `error` is `red`, `series-1` is `blue`. Override a gray and every role on it follows.
- Breaking: the video tokens are gone (`bg-media`, `bg-media-overlay`, `bg-media-track`, `text-on-media`, `text-on-media-secondary`). Video uses `black` and `white`, see-through where it needs it.
- Near-equal grays merged: `bg-selected`, `bg-subtle-pressed` and `border-raised` are one step (`gray-4`), and so are `bg-subtle-hover` and `border` (`gray-3`). In dark, menus sit on `gray-2`.
- The color page shows the whole palette, chart and provider colors included, then each role with the color it comes from.
- Table: a column that is both `narrow` and `nowrap` never wraps at any width. The table then sizes its columns by what they hold, so token names stay on one line.

## 0.69.0 (2026-12-16)

- Dialog `kind`, typed per kind, so a missing or stray prop fails the type check:
  - `confirm`: `consequence`, `confirmLabel`, `tone` (danger or primary) and `onConfirm`. Focus starts on Cancel, so Enter never takes the step. While the step runs the card holds and cannot close; it closes when the step resolves and shows the error over the buttons when it throws, with focus back on the button.
  - `form`: fields as children, `submitLabel` and `onSubmit` (gets the form's data). Submit and Cancel are drawn for you, with the same hold, close and error.
  - `secret`: `secret` and `note`. A warning line, the value with Copy, and Done. The veil and Escape do not close it.
  - `task` (the default): as before, with `actions`.
- Every dialog keeps its head and buttons still while a long body scrolls, and is never taller than the window.
- Dialog `width="wide"` (task and form): four modules of the grid, for a brief or a table.
- The api-keys and settings blocks use the form, secret and confirm kinds.
- Tabs: the focus ring rings the tab, 8 past the name on each side and clear of the underline.
- Accordion: under a pointer only the mark goes to ink. The wash that crossed the hairlines and covered an open answer is gone.

## 0.68.0 (2026-12-16)

- Focus: one soft ring everywhere, 3px of half see-through gray round the control's own edge (tokens `color-focus-ring`, `size-focus`), in place of the 2px ink ring a step away. Small controls get a ring their size: a checkbox's is 22, not 28.
- A field reached from the keyboard turns its edge the focus gray and takes the ring outside. A field with an error keeps its red edge on focus, with a red ring.
- Every component's ring is the same one: calendar days, chart, code copy, code tabs, file grid, inspector close, segmented, sidebar, slider, stepper, tabs, video. A pressed calendar day no longer needs a ring of its own.
- Tabs: the ring sits round the name's line, a step either side, and stays clear of the chosen tab's underline. Code tabs the same.
- Checkbox and radio stand on the same line as other controls (`border-strong`), not a dark edge.
- Dialog: the card takes the soft shadow every raised surface has, so it parts from the page in light.
- `color-focus` is now the gray edge of a focused field. `size-outline` stays for drawn edges (drop zone, chart selection).

## 0.67.1 (2026-12-16)

- Sidebar: the brand and search sit 16 apart and the places 24 under them. Rows are one line, ending in an ellipsis when a name is too long, and a finger's height on touch. The pointer only inks a row, so only the current row is filled. Focus rings draw inside rows, so the sidebar's edges never cut them. The places fade at the edge while they scroll. A group name's descenders are no longer cut.

## 0.67.0 (2026-12-15)

- Page `header="side"`: an app's places in a sidebar at the window's start from the desktop width (240, token `size-sidebar`). The brand on the page title's line, then the search and actions, the places (`links`) as rows with the current one filled, the contents' groups, and social links and the mode switch at its foot. Under the desktop width the page keeps its header and menu.
- NavGroup `href`: a group's name is a link to the group's own page, in Nav, the side nav, the menu and the sidebar.
- In the sidebar the Command trigger is a row at label size, its keys at the end.
- Token `size-rail-narrow` (208), defined everywhere, for the narrow rail's width outside a page.
- New block: Sidebar app.

## 0.66.1 (2026-12-15)

- Select `fill`, as on Field, so a panel's fields and selects fill it together.

## 0.66.0 (2026-12-15)

- Field `fill`: the field fills what holds it, however wide, for a search over a list or the fields of a framed panel. Without it a field still stops at four columns (672).

## 0.65.1 (2026-12-15)

- Field: capped at four grid modules (672) instead of the reading measure (68ch), so a field ends on a column edge and fills anything narrower that holds it.

## 0.65.0 (2026-12-15)

- The window's paper and body margin apply only while a Page is mounted (Page sets `data-interspan-page` on html). A site that also has pages built another way keeps its own root on them, also after moving between the two without a reload. An app that uses Interspan without Page sets its own html background.
- Selection's gray wash applies only inside `.interspan`.
- Heading: on a phone a page title's actions stand under the title and its line, at the start, 24 below them, as tall as their controls.

## 0.64.0 (2026-12-15)

- Beside: the panel always ends on the row's end. With `ratio`, the room the figure leaves lies between the two, not after the panel.
- Beside `panelWidth="content"`: the panel is as wide as what it holds. Alone on its line, either panel takes the line.

## 0.63.1 (2026-12-15)

- Stepper: clicking or tabbing into the number selects all of it, so typing replaces it.

## 0.63.0 (2026-12-15)

The app page's title block, one focus ring

- App and screen pages: the title's line is set at label size, the size of the data under it, 12 under the title. The part after the title stands 24 off (parts stay 40 apart, sections 64), in Narrow too. A section's name is body size in strong weight, so it never competes with the page title.
- Stepper: one focus ring, around the whole track, and only from the keyboard. A click into the number shows the caret, no ring.
- Beside with `ratio`: once the panel drops under the figure it takes the line.

## 0.62.0 (2026-12-15)

What the developer app found, second round

- Table: a plain button hanging off the last column no longer makes the table scroll by its padding. Plain buttons line up with the words around them in any column: at the end of an end column, else at the start.
- Table `pin`: first or last, the column that stays in view while a wide table swipes on a phone.
- A headerless Table opening a named Section rises so its first row shares the name's cap line.
- Callout `kind`: its own word ("Out of credits"), or false for none.
- Charts: an x label hanging at the plot's edge never runs into its neighbour; the neighbour gives way. Each date rhythm is measured with its own labels.
- Text tones error, warning and success.
- Picker range `latest`: the last day that can be picked.
- Field stops at a reading line's width.

## 0.61.0 (2026-12-15)

What the pricing page found on Beside

- Beside `stacked="panel-first"`: once the panel drops under the figure it comes first, so the controls and the answer are in the first screen on a short phone. Side by side, the figure stays at the start.
- Beside `ratio`: the figure's width over its height. The figure narrows so it never stands taller than the window under the header, less the page's top space above and below it.

## 0.60.1 (2026-12-15)

What the Plans screen found on AppFrame

- The canvas starts 8 left of the toolbar and the work 8 in from it: the work still lines up with the toolbar, and a mark beside a card in the first column (a changed step's bar) shows instead of being cut.
- The canvas is its own layer, so nothing sticky in it paints over the inspector, whatever its z-index.
- The canvas carries data-interspan-canvas, so code outside AppFrame can find the scroller without canvasRef.

## 0.60.0 (2026-12-15)

What the developer app and pricing page found

- App and screen layouts with a side menu run the work to the window's margin, so a table and its action end where the header ends. Their menu is set at label size, 16 apart, groups 40 apart, group names tertiary: never louder than the data.
- Table `paging`: which rows, then Newer and Older, on a line under the table. A plain button ending a row hangs on the table's edge.
- Dialog: raised, with the quiet edge every raised surface has, so in the dark the card stands off the page.
- Money under 1K keeps its cents ($182.40). Durations from an hour read in hours and minutes (312h, 2h 5m).
- Stepper: a finger-wide button on touch screens; with no max it keeps room for four figures, so it never widens at 100.
- Beside: a figure with a panel at an inspector's width beside it, side by side until the figure would read under 416.
- Blocks: API keys sets Key and Last used narrow, so the name takes the room.

## 0.59.0 (2026-12-15)

Screens you work in

- AppFrame: one screen to work in. A toolbar on one baseline over a hairline, a canvas that scrolls both ways on its own, a status line at its foot, and the chosen thing's Inspector over the canvas's right. The canvas never narrows for the inspector, so the work under it never moves. `axis` holds still at the canvas's top and shows its hairline once the work scrolls under it; the canvas marks data-scrolled-x and data-scrolled-y for anything else pinned. `canvasRef` to scroll it from code.
- Page `layout="screen"`: an app that is one screen on a desktop. The window never scrolls; the frame takes what the header leaves. Under 1100 it scrolls as a page.
- Small controls are no longer sized in em: one set under a larger font (a heading) was taller than one in a table.
- Heading actions center on the title's first line of capitals, however many lines the title takes.
- Links in an Inspector or Properties show their underline under the pointer only (touch screens keep it).
- Blocks: Runs board. Skill: Panels and Screens rules for the frame.

## 0.58.0 (2026-12-15)

Controls that read as controls

- Segmented: one grouped control. A quiet track holds every option and the chosen one is a deeper fill on it, so a row of options no longer reads as loose words with one highlighted. Same small height; options hover on the track.
- Stepper: a whole number set by − and +, or typed, on the same track at a small control's height. min, max, step, unit; arrow keys step.
- Blocks: Review and Dashboard use the app layout.

## 0.57.0 (2026-12-15)

Screens that compose

Parts were right alone and wrong together: app screens used a document's rhythm (the work 104 under the header, sections 104 apart, a display title over a table) and every page picked its own gaps. Now the system sets them.

- Page `layout="app"`: the work starts 40 under the header, sections stand 64 apart, the page title is set at title size with its line 16 under it, and the page's parts stand 40 apart on their own. `document` stays the default.
- Form: fields 24 apart, their buttons in a row 40 under them, an optional note 24 under that. Takes `action` (an address or a server action) or `onSubmit`.
- Narrow: one task alone in the middle (sign in, sign up, a code). A column as wide as an email address needs, its parts 40 apart.
- Dialog `actions`: its buttons in a row 40 under the body; the body's parts stand 24 apart.
- Properties: `strong` on the row the others add up to, a total or the chosen one.
- Checkbox and RadioGroup: with a mouse, options stand 32 apart instead of a finger's 44, so a group reads as one list. Touch keeps 44.
- A plain button at the start or end of a Form's buttons or note, or a Dialog's buttons, hangs so its words meet the edge.
- Skill: a seventh part, Screens.
- Blocks: API keys (new), Sign in and Settings now use the app layout, Form, Narrow and Dialog actions.

## 0.56.3 (2026-12-15)

Faster live pages

- No style asks the whole document what it holds (`:has()` on html, body or the root). Such a rule is checked again on every change anywhere, so an app that updates live restyled every element each time. The window's margin, paper and selection are now set plainly, with no weight, and Page marks a fixed footer on the root itself.

## 0.56.2 (2026-12-15)

Right where it belongs on a zoomed page

- Tooltip, HoverCard, Menu, Picker and DateInput sit beside their anchor on a page in CSS `zoom`; they landed off by the zoom.
- Pinched in, they stay inside the part of the window that shows.
- The Tabs underline, the drawn scrollbar, the chart tip and the side nav measure the same way, so zoom no longer moves them.

## 0.56.1 (2026-12-14)

A quieter scrollbar

- The drawn bar moves with the content on every frame: it rides the scroll in CSS where the browser can.
- Only its opacity changes over time. Under the pointer it thickens at once, from 2 to 4, instead of growing.
- It shows while the box scrolls and on its own lane, no longer whenever the pointer is over the box.
- Inset 4 from the edge and 8 from each end, at most half the track long, one step quieter in color.
- No drawn bar on touch screens, where the system shows its own.

## 0.56.0 (2026-12-14)

Panels for apps

- Dock: from 1100 the panel takes its own column; under 1100 it lies over the end of the work, and on a phone over the screen. It no longer moves in, since a panel is opened and switched many times a minute.
- Properties: `tone` on a value, for what it means: warning, success, error, or secondary for one that matters less.
- ScrollArea: `axis="both"`, for a canvas, a timeline or a board. It fades at no edge and draws both bars.
- Skill: two more Panels rules. Short details show in full, and an app screen never scrolls as a whole.

## 0.55.0 (2026-12-14)

Side panels

- Inspector: one selected thing in detail, in a panel docked beside the work. Three levels of text and no more: the title, a section's name, the content. The state shows once, as a badge on the line under the title. The head stays put and the sections scroll in their own box. Escape closes it while focus is inside.
- InspectorSection: a name, then its content. Every section has one padding and parts from the next by a hairline.
- Properties: named facts, one per row, names in one column and values from one edge.
- Dock: the work, and at its end the panel. The panel takes its own column and never covers the work; on a phone it lies over the screen until closed.
- Tokens: `size-inspector` (384).
- Skill: a sixth part, Panels, with the rules for side panels.

## 0.54.0 (2026-12-14)

Charts in color

- Charts pick a series' color from what it is. One series stays ink. A series with a `tone` is an outcome: green, orange or red. A series with `brand` is that provider's, in its own color (OpenAI, xAI and Vercel take the text's). Two or more other series, or one beside providers, take the series colors: blue for yours, then teal, purple, pink and brown, and gray for the rest past five.
- Bars and areas in those colors are softened a step, and a line's name at its end takes its color.
- Sparkline: `brand`, for a row about a provider.
- Tokens: `color-series-1` to `-5` and `color-provider-*`, each with its dark value. No series color is green, orange, red or yellow, so none reads as good or bad.
- Site: one mode on screen, the header's. Create has no mode setting of its own, and the Mode page no longer shows a forced dark demo. The build fails if any part of a page shows the other mode.
- Site: Create is a canvas. The whole wall, themed live, under a bar of settings held below the header; Copy theme copies the CSS.

## 0.53.0 (2026-12-13)

Small charts you can read

- Sparkline: a dot marks the latest value. Under the pointer a dot follows the line and an ink tip reads the value there, with its day or hour from `points` and its unit from `format`. A gap in the line is skipped, never shown empty.
- Sparkline: the tip sits in the top layer, so a table or a scrolling box never cuts it off, and it takes the mode of the page around it.
- Stat: its trend reads in the Stat's own format.
- Tokens: `size-dot` (6), a point marked on a line.

## 0.52.0 (2026-12-13)

The text comes first

- Page: a narrow rail (the page's contents) takes its column only from 1400 wide, a wide rail (request and response) from 1280. Under that the narrow rail steps out and the wide one follows the text, so on a small laptop the text keeps its full reading width (822 at 1106, was 385).
- Page: a rail with nothing in it takes no column, and a rail Contents with fewer than two places renders nothing.
- Page: the docs frame has no grid gaps. The margins belong to the side and the rail, so an empty column costs no space and the text runs to the window's margin.
- Prose: text grouped in a plain wrapper (a section per heading, a Markdown renderer's div) keeps the 24 rhythm. Headings no longer sit on the paragraph under them.

## 0.51.0 (2026-12-13)

One address, richer charts

- The docs live at interspan.respan.ai. design.respan.ai and respan-design.vercel.app redirect there with the path kept, so registry addresses in earlier versions keep working.
- BarChart dates every bar while they fit, then every other or every third, counted from the latest bar, never an uneven skip.
- LineChart names a series' dashed `previous` line at its end, so it needs no legend.
- Create: four choices (brand, grays, scale, mode) restyle a wall of live pieces and give back theme.css and a link.
- The home wall never shows a piece in the other mode.

## 0.50.0 (2026-12-13)

A small accordion

- Accordion takes `variant`: `rows` (the default, questions on hairlines) or `compact`, small lines in the secondary text with an arrow before each name that turns down when it opens. Under a pointer or open, the line goes to ink. For what most readers skip, such as more code samples.

## 0.49.1 (2026-12-13)

Nothing scrolls by accident

- A box whose content is longer only by its own end padding no longer scrolls. Nothing was hidden, but a trackpad could move a code block or table sideways by a few pixels and fade its last letters.
- Header: when its row does not fit the window, it takes its phone form at any width, with the links, search and switches in the menu. Between 640 and about 760 the row used to run past the window and the whole page scrolled sideways.
- Nav: a line with a method is exactly as tall as a plain one, so a folder of endpoints keeps the list's pitch (it was about 12 taller per line).
- ScrollArea scrolls inside a box of fixed height or a flex column again. 0.49.0 put it in a frame that did not pass the height on.
- Site: the wall's columns are never narrower than three units, so a table or a line of code in a piece is never cut. Four columns from about 1400, then three, two and one. The API reference block shows methods in its contents.

## 0.49.0 (2026-12-13)

A wall that moves, scrollbars that take no room

- No scrolling box draws the browser's scrollbar any more, in either direction. Where bars always show, it took room, so a code block or table that scrolled sideways was taller than one that did not. ScrollArea, CodeBlock, CodeGroup, Table, Picker, Menu and Command draw their own bar over the content instead: 3 thick inside the padding, shown while scrolling and under the pointer, 6 thick under the pointer and draggable. A row of tabs and plain code in Prose still scroll, with no bar.
- Prose: a second-level heading takes a section's space above it (104 on a desktop, 64 under it), as Sections do, so docs set in Prose read on the same rhythm as Interspan's own. A heading that opens a Prose placed after something, such as text split around a component, keeps its space; only the start of a document loses it.
- Meter and Progress glide to a new value instead of jumping, so a live count or a run filling up reads as motion. Still for anyone who asks for less motion.
- Tabs: the underline slides when the open tab is changed by its `value`, not only by a press.
- Site: the home wall runs four columns wide (three, two, one as the window narrows), cut at a fixed height and fading into the page, with See all blocks under it. 32 pieces in 20 places, real components only.
- Site: one place changes at a time. A piece moves on by itself (a tab, a count, a chart's range, a notice) or gives way to the next one by a fade, a rise, a wipe or a slide. One chart turns between light and dark. Nothing moves under the pointer, while focused, out of view, or for anyone who asks for less motion, and Pause stops it all.

## 0.48.0 (2026-12-13)

Methods in the contents, accordions under a pointer

- Nav items take `method`: an endpoint's page shows its HTTP method at the end of its line, in the method's color.
- Method: POST is green, since it adds. GET, HEAD and OPTIONS stay plain, PUT and PATCH orange, DELETE red.
- Accordion: under a pointer a row takes a wash and its mark goes to ink. The wash reaches past the words, so nothing moves.

## 0.47.0 (2026-12-13)

Colors named by role

- Breaking: every color token is renamed by role, then variant, then state. paper is bg, wash is bg-subtle, raised is bg-raised, select is bg-selected, shade is bg-overlay, line is border, edge is border-strong, raised-edge is border-raised, lift is shadow.
- Breaking: ink splits in two. Text is text; the dark fill of a primary button, tooltip, checked box or selected tab is bg-inverse, with bg-inverse-hover and bg-inverse-pressed. on-ink is text-inverse.
- Breaking: ink-soft, ink-muted and ink-faint are text-secondary, text-tertiary and text-quaternary. States end in -hover and -pressed everywhere (wash-press is bg-subtle-pressed, error-press is error-pressed).
- Breaking: video colors are bg-media, bg-media-overlay, bg-media-track, text-on-media and text-on-media-secondary.
- Breaking: Text tone is primary, secondary, tertiary or quaternary (was ink, soft, muted, faint). Table column tone is primary or secondary. Chart tone ink is neutral.
- The color page is grouped by role: backgrounds, text, borders, video, meaning.

## 0.46.2 (2026-12-13)

Provider logos

- ProviderLogo: OpenAI, Anthropic, Google Gemini, Mistral, Meta, DeepSeek, xAI and Vercel, in one color that follows the text. A name outside the set is a type error.
- LinkCard examples use real logos: a row of providers, and a row of cards with names only. The arrow on a card that leaves the site is no longer read out.

## 0.46.1 (2026-12-13)

Copy that holds still

- Button and SplitButton take `copy`: the text to copy. The words turn to Copied for a moment in the button's own width, so the opener beside it no longer slides, and a second press only restarts the moment.
- SplitButton: the focused half is drawn over its neighbour, so its whole ring shows.
- The fallback copy puts focus back where it was, with no ring and no scroll.

## 0.46.0 (2026-12-13)

Video that fills its box, keys on actions, unfiltered pickers

- VideoFrame `aspect` takes `fill`, so the frame takes the box it is put in both ways and the picture letterboxes inside, or a number for the clip's own shape (2.56).
- VideoBar actions take `keys`: the page's shortcut, shown as a cap after the words, as play shows Space.
- Picker kind one: an option whose value is "" means no filter. While it is picked, the closed picker shows only its label ("Assignee"); the option keeps its own name in the list ("Anyone").

## 0.45.2 (2026-12-13)

Checkbox in a table cell

- Checkbox takes `hideLabel`: its label is read out but not shown, for a box in a table cell or beside a name that already says what it turns on.

## 0.45.1 (2026-12-13)

The wheel reaches the page

- Code blocks and tab panels no longer hold an up-and-down wheel: with the pointer over code, the page scrolls. Only a dialog keeps its scroll to itself, and a ScrollArea, the side menu or the rail hold the wheel only while they have more to scroll. The build fails if a box that cannot scroll up and down holds the wheel.
- A chart's hidden table no longer widens a narrow page: it is hidden inside a box of its own.
- A small button in a Controls row that grows on a phone keeps its press area to its own box.

## 0.45.0 (2026-12-13)

Video

- VideoFrame: a black frame of a fixed shape, in both modes. The page's own video goes inside it, letterboxed, so nothing moves while it loads. `overlay` draws over the picture and turns with it; `chip` names the camera in the corner.
- VideoBar along the frame's foot: a scrubber on the bottom edge, play with its Space key, the time in m:ss.s, speed, quarter turns and the page's actions. Shown while paused; while playing, only under a pointer or with focus inside. Every press keeps focus where it was, so the page's keys keep working. Kinds: `clip`, `tile` (scrubber and play) and `live` (no scrubber, time since it started).
- VideoToolbar: tools under the frame, at either end.
- Media color tokens (`media`, `on-media`, `on-media-soft`, `media-scrim`, `media-track`), the same in both modes. Play, pause and rotate glyphs.

## 0.44.0 (2026-12-13)

Heading, Controls, plain Compare, switch on request

- Heading: a title, its line and its actions as one unit. The line stands 24 under a page title and 16 under the others; actions sit on the title's line at the end.
- Controls: a row of fields, selects and buttons that share one size. Its `size` sets every control in it. On a phone the row is one finger-high line. Button, Field and Select read their height, padding, font and tracking from one set of control values.
- FileButton `size` is small by default, as Button.
- Compare: the frames are plain and alike. The verdict is the word and its mark, a tick in green or a cross in red.
- npm: the package page has a README (install, one example, every part), keywords and links.
- Header maker: the logo is 0.6 of the site's logo, the hairline as tall as its brackets, 12 on each side, so the credit never rivals the name.
- Header buttons center on the bar again, as the lab's do (0.43 set them 1 lower to share the links' baseline).
- Breaking: Page no longer adds a light and dark switch by itself. A page follows the reader's setting; `modeSwitch` adds the sun or moon switch.
- Button takes `icon`: a mark before the words, 16 in a small button and 20 in a large one, in the label's color.
- Button takes `icon` with `label` and no words: a square button, its label read out and shown in a tooltip.
- Button `danger` variant: an action that deletes or cannot be undone, filled in the error color. New color tokens `error-hover` and `error-press`.
- Button takes `ref` (React 19), so a menu or popover can anchor to it, and `form`, `name` and `value` for a submit button outside its form. `onClick` receives the event.
- New size tokens `icon` (16) and `icon-large` (20).
- Segmented takes `disabled`: every segment keeps its place and loses contrast.
- An icon-only Button that opens a menu, popover or hover card (`aria-expanded` or `aria-haspopup` set) shows no tooltip, so the two never stack.
- Field takes `type="number"` with `min`, `max` and `step`, `inputMode`, `unit` (a "$" before or "%" after the value, inside the box), `maxLength`, `autoFocus`, `onBlur` and `onKeyDown`. `time` joins the types.

## 0.43.1 (2026-12-13)

Open buttons look open

- Picker, Menu, SplitButton and the date field: while their list is open the button stays pressed and its arrow turns up, in ink, so the list's button is plain to see.

## 0.43.0 (2026-12-13)

Folders, rails and API references

- Nav folders: an item with `items` is a folder that opens and closes, its pages one step in on the same rhythm as the rest. The folder holding this page starts open. A page left out of the contents marks the page whose address it sits under.
- Page `rail`: a column held in view beside the text while it scrolls. `narrow` for the page's own contents; `wide`, half the page, for a request and response kept beside an endpoint. Under 1100 a wide rail follows the text and a narrow one steps out.
- LinkCard: logo and description are optional. Cards in a Grid share one height and their names share one line; the logo centers on the name's capitals. Cards in a Grid keep the gutter between rows.
- Header: everything on the right centers on the name's capitals at every width. The mode switch stood 11 high beside the menu button on tablets and 2.5 low with no links;
- Types: `NavItem`, and `LinkGroup` for a footer's plain groups.
- Docs: the API reference block, with folders of endpoints and a wide rail.

## 0.42.0 (2026-12-13)

Menus, split buttons and badges

- Menu: a button that opens a list of actions, links or things done here. SplitButton: one action joined to a square button that opens its relatives ("Copy page", then View as Markdown, Open in Claude). Two focus stops; arrows, Home, End, Escape and Tab work as in any menu, and focus moves into the rows.
- Every menu (Picker, Menu, SplitButton, Command): rows run flush inside the border. The row under the pointer fills the menu's width, with no strip above the first row or below the last. Words still start where the button's do. A split button's menu ends on its arrow's edge.
- Badge: a short tag in neutral, success, warning or error. Method: an HTTP method in mono, colored by what it does to data (DELETE red, PUT and PATCH orange, the rest plain).
- Callout `tip`. Prose sets h4 to h6. InMode shows its contents only in light or only in dark, with no flash of the wrong one.
- Prose styles reach plain elements only: Steps, tables and cards placed inside keep their own look.

## 0.41.0 (2026-12-13)

Footers by page type, Blocks by category

- Page `footer` takes a position. `fixed`: one line held at the window's foot while the page scrolls under it, for docs, changelogs and product screens, with or without a side menu; it holds a note, links and a maker, nothing taller. `end`: after the page, for marketing. Breaking: pass the Footer's props with `position`, not a `<Footer>`.
- Every page is at least the window's height, so a footer never stands halfway up a short page.
- A place is offered once: Page leaves out any footer link, social link or group link the header already has.
- Header `maker` is the maker's logo again, past a hairline, three quarters of the site's logo and soft. The name is trimmed to its capitals, so name, hairline and logo share one center line. On a phone the maker steps out. Breaking: `maker` takes `logo`, `href` and `label`.
- ModeSwitch is an icon: a sun while the page is light, a moon while it is dark, named and tipped "Switch to dark mode" or "Switch to light mode". In the header the icons close the row together, after search.
- Glyphs `sun` and `moon`.
- `npx interspan add <block>` copies a block into components/blocks and installs the package it imports from. `npx interspan list` lists the blocks.
- Docs: Blocks has categories (Featured, App, Account, Marketing, Content), each block its own page, and three new blocks: Review queue, Settings and Verify. A frame's bar holds Preview or Code, the width, the command that adds the block, and Open.
- A build check fails on a footer stranded above the window's foot.

## 0.40.0 (2026-12-13)

One menu surface, rows centered on drawings

- Menus: Picker, the date panel, HoverCard and the chart tooltip open the same raised surface. One inset of 4 on every side, a real border no row can cover, a lighter fill over a dark page, a soft shadow over a light one. A picked row shows only its tick, so it never looks like the row under the pointer.
- Colors: `raised`, `raised-hover`, `raised-edge` and `lift` for what opens over the page.
- Table: a row holding a sparkline, meter or picture centers its cells on the row's middle. A sparkline in a cell keeps a sparkline's width. Only number columns use equal-width digits.
- Kbd: the cap is trimmed to capitals and centered, and a drawn key (⌘ ⇧ ↵) is exactly a capital's height, so ⌘ and K match. The search trigger centers its caps.
- Button `bracket`: the brackets clip sideways only, so they are never cut at the top or bottom.
- Header `maker` is words: "Interspan by Respan" in one size and weight, the maker soft.
- Segmented options take `keys`, a shortcut cap inside the segment. Progress takes `rest` (the name of what is left) and `note` (a muted line beside the total).
- Slider sets the control font, so it is 32 tall beside small buttons.
- A build check fails on any rule that trims its text and hides overflow up and down.

## 0.39.1 (2026-12-13)

A changelog grouped by day

- Section with a name: on a desktop the name stays in view beside a long part, under the header.
- Docs: the changelog prints each day once, gives every release a title, and shows what a release added live beside its notes.

## 0.39.0 (2026-12-13)

Controls for tools, one focus ring, centered docs

- Segmented: a tool's two to five modes side by side, one chosen. Arrow keys move the choice; the row never moves.
- Slider: a value along a range. Hairline track, square thumb, `hideLabel` and `disabled`.
- Progress (charts): how far a body of work has come. Parts stack along one bar from ink to soft, each named with its count and share; what is left is the bare track.
- Checkbox and RadioGroup `disabled`: faint words and a dashed box. RadioGroup takes `size` small.
- Checkbox and RadioGroup: on a label of two lines the box sits on the first line.
- Kbd: keys are set in mono one step under the words beside them (small), so a hint reads as a hint. ⌘ ⇧ ⌥ ⌃ ↵ ⇥ ⌫ and the arrows are drawn glyphs at cap height, the same on every system; Escape reads Esc. In a button the hint sits 8 after the words, on their baseline.
- Table: number and narrow columns are eight letters of their text and a gutter wide, so a short status ("In progress" after a mark) stays on one line at every text size.
- Field and Select: one focus ring, on the box, so a focused field keeps its size and lines up with its neighbors, and a scrolling column never clips it.
- Tab: a tab panel or a ScrollArea is a stop only when nothing in it can take focus (and, for ScrollArea, only while it scrolls), so Tab goes straight to the fields in an example. The side menu comes before the document, as on screen, and what takes focus scrolls clear of the held header and footer.
- Docs pages on a wide window: the page stands in the middle of the window, the side menu at the left.
- Charts: a date with no time is that day wherever the reader is. Points sat a day early west of London; they now sit on their labels.
- The fade under the held header and over the footer is one small step deep.

## 0.38.0 (2026-12-13)

Docs pages stay one width on wide screens

- Page with nav on a desktop: the side is as wide as its longest name, the page starts one margin after it and is at most 1040 wide. A wider window leaves the extra room on the right instead of spreading the page.

## 0.37.0 (2026-12-13)

Larger text on product and docs pages

- Product and docs pages read larger on a desktop: each text size is the larger of its desktop and phone size, so a desktop never reads smaller than a phone. Body 15, label 13, code 13, small 12. Headings and titles are unchanged. Fluid (marketing) pages are unchanged.

## 0.36.0 (2026-12-13)

Blocks: whole screens to copy

- Blocks: whole screens made only of components, with no CSS of their own. Dashboard, Article, Pricing, Sign in and Changelog, each live in a frame at desktop or phone width, with its file to copy. On the home page and at /blocks/.
- Stat: the change keeps a larger step under the number, so the number's descent never crowds it.
- Table: on a narrow table, column names stay on one line and the table scrolls sideways.
- Measure: the detector runs on every block, every chart page and the changelog.

## 0.35.0 (2026-12-13)

The bracket button, GitHub in the header

- Button `bracket`: a primary whose brackets are text. Under a pointer they open around the words and the button widens with them; the press closes them. At most one on a page. `primary` is plain again, with no marks.
- Header `social`: icon links after the site's places, such as GitHub. In the menu by name on a phone. `SocialLink` replaces `FooterSocial`, which stays as an alias.
- Footer `maker`: "by" and the maker's logo at the end of a one-line foot, soft, ink under a pointer.
- Grid `columns`: 3 or 4 (the default).
- The side menu is as wide as its longest name, so its scrollbar sits beside the names.
- HoverCard opens above its link, so the list under it stays in view (below only when there is no room above).
- Measure: at most one bracket button on a page, and no two links in the header and footer to the same place.

## 0.34.0 (2026-12-13)

Fixed sizes, a fixed frame and ScrollArea

- Breaking: sizes are fixed. The unit is 8 on every screen, so text, controls and spacing are the same on a 1440 laptop and a 2560 monitor, and a wider window shows more instead of the same thing bigger. A marketing page opts into growing with the window, as the lab does, with `Page fluid`: there every size follows the window on a desktop, from 0.8 to 1.25 of its 1440 size. Apps and docs leave it out.
- A Page with a side menu is a fixed frame on a desktop: the header holds the top, the footer is always in view at the bottom, and only the menu and the content scroll between them. Content passing under either fades into the paper. The side menu never moves, from the top of a page to its very end. Phones keep plain page scrolling.
- ScrollArea: anything that scrolls fades at an edge with more past it, and only there, as deep as what is left up to 24, so a hair of overflow loses a hair and not its last letters. Thin scrollbar under a pointer; reaching the end never scrolls the page behind. Code, CodeGroup, Table, the Picker's list and the side menu all use it.
- Compare: Do beside Don't, each live in a frame of equal height. The verdict reads three ways: the word, a tick or a cross, and the frame's top edge in green or red.
- Field `type="date"` opens Interspan's own month, the same in every browser, and sends yyyy-mm-dd. The Picker's custom span picks both ends in the same month view, the days between them filled. Arrows, Page Up and Page Down, Home and End work as in any calendar.
- Clauses and Steps take `hang`: numbers in the margin when the page has one. Without it they stay inside the text's box.
- A title row on Code keeps its rule outside the scroll fade.
- The build now detects layout faults on every docs page at a desktop and a phone width: a page that scrolls sideways or past its end, a part outside its example's frame, a browser's own control, a one-line part that wraps, cut text, tables of the same columns that do not line up, and text too close to the text below it.

## 0.33.0 (2026-12-13)

Picker, and fields as boxes

- Picker: what a toolbar picks with. One look closed for every kind, a small filled block with the label, the choice and one arrow at a small button's height, so a row of them lines up. kind one picks one, kind many picks any number (none means all, with a search line from nine options), kind range picks a preset or two days. Its own list opens under it and works from the keyboard. Select stays for forms.
- Breaking: fields have no underline. Field, Select and OneTimeCode are boxes in the secondary button's fill, words a step in from the edge, the label 8 above. Writing in one draws a hairline of ink inside the box; an error draws it in red; a value that cannot change is a dashed frame with no fill.
- The primary's brackets show under a pointer without changing the button's size, so a row of buttons never moves. 0.32.0 drew a cross in place of the closing bracket; it is back, and the build now checks both marks. The drawn marks are renamed `--interspan-glyph-*`, apart from the brand's `--interspan-mark-open` and `--interspan-mark-close`.
- Breaking: HoverCard takes `title` and `description` and sets them, the title in ink at body size over a soft line at label size, at one width; or `preview` for the thing itself. `content` is gone from HoverCard.
- A title over its line stands 12 apart in LinkCard and Tiles, so an underline under a pointer never touches the words below.
- A Header without a Page also takes the browser margin off and paints the window in paper, for a one-screen app.
- Dropzone is a flex column, so what it holds can center or fill it.

## 0.32.0 (2026-12-13)

Drawn marks, a side menu that stays put

- Marks are drawn, not typed: the tick, the radio dot, the select arrow, the accordion plus and minus, and the dialog close are one set of lines on a 16 grid at a 1.5 stroke with square ends. They sit in the box the same way in every browser and both modes. The new `box` token (16) sizes a checkbox, a radio and every mark.
- The side menu of a Page scrolls on its own: scrolling the page leaves it still, it keeps its place from page to page, and the page you are on is in view when you arrive.

## 0.31.0 (2026-12-13)

Brand marks on the primary button

- Breaking: Button has three variants: primary, secondary and plain. `bracket` is gone because the brackets are the brand's mark, drawn on every primary: they open around the words under a pointer and close on the press, as the lab's buttons. The tokens `--interspan-mark-open` and `--interspan-mark-close` hold the marks; set both to `none` for a primary with no mark. The brackets now show whole, feet above and below the capitals, centered on them (they were cut at the foot).
- Header on a phone: the first secondary stays beside the menu, or the primary when there is no secondary. A primary beside a secondary is for a desk and is left out; plain actions go in the menu. With nothing for the menu to hold, there is none.
- Opening a dialog, search or menu no longer moves the page sideways. The scrollbar's room is kept only where the window drew a scrollbar.
- A Page anywhere in the body takes the browser margin off and paints the window in paper (it had to be the body's direct child).
- Checkbox takes `size`: small sits in a row of small controls, at a small button's height with label-size words.
- A plain button at either end of a Row hangs its side padding, so its words meet the edge like the fields above it.
- Key hints inside buttons and the search trigger are hidden on touch screens.
- Figures never break a number across lines.
- Command: Enter on a result goes through its link, so a router or a preview handles it as it would a click.
- Page: main has `id="main"`, so a skip link works without script.
- Licenses: the typefaces are under the SIL Open Font License, not MIT, and LICENSE and the README now say so. The package carries the licenses of Respan Mono, Inter and Roboto Mono in `dist/fonts`.
- Docs: Components shows every component live, in groups by what it is for, with plainer lines and the names people search for. Links in examples no longer move the page, and the examples use real addresses. The build fails on a link to "#" or to a part of a page that does not exist.
- Writing: a textarea that is only text, for a title, a lead or a source, and grows with what it holds.
- FileGrid, Dropzone and FileButton: a media library. Folders and files in a grid, drop files anywhere on it, or choose them with a button.
- Field: `hint`, `disabled`, `mono`, `type="date"` and `hideLabel`. Select: `disabled` and `hideLabel`.
- Callout: `action`, a button or link after the words. Tabs: `count` beside a tab's name.
- Breadcrumb: an item can be a button (`onSelect`), and links go through the link provider.

## 0.30.0 (2026-12-13)

Charts

Charts, drawn by Interspan and styled like the rest. Gray by default; color only for meaning.

- `import { LineChart, AreaChart, BarChart, Sparkline, Stat, Meter } from "interspan/charts"`. Hand a chart rows and say which key is x and which are y. No chart library underneath.
- LineChart: one line per series, names at the line ends, the period before as a dashed line, a dashed last segment while a period is still open, marks for a budget or a target. AreaChart stacks.
- BarChart: series stack; values under zero stack down from a zero line. `horizontal` puts names on the left.
- One unit and one precision per axis: `format` is count (K/M/B), money ($), percent or duration (ms, s, m). Zero is always on the axis.
- Hover or arrow keys show every value at that point, sorted, with a total when series stack. The tooltip stays inside the chart. Every chart carries a table of its rows for screen readers.
- `tone` gives a series its meaning: success, warning or error. Everything else is shades of ink.
- Stat: a label, a value, its change colored by whether up is good, and an optional trend line. Meter: turns orange at 80% and red at 100%. Sparkline: a trend in a table cell or a line of text.
- Header: a brand with `logoSize: "large"` is 3 units tall, as the lab (24 at 390 and 1440, 30 at 1920).
- Docs nav: a group name sits as far from its first link as the links sit from each other.
- style.css names the layer order first: `theme, base, interspan, components, utilities`. Your styles in `base` sit under Interspan; Tailwind needs no setup when style.css is imported before it.

## 0.29.0 (2026-12-13)

One install, no setup

No setup. Install the package, import one stylesheet, use the components.

- `npm i interspan`, then `import "interspan/pages/style.css"` once. The package ships compiled components (no transpile step) and one stylesheet with the tokens, every component, Inter and Respan Mono. Nothing to copy into `public`, no font package to add. Tested in a new Next.js app and a new Vite app with no config.
- Defaults are the opinions, so a prop is only set to say something else: Button is small and secondary, Text is body, Stack is 24 apart, Row is 8 apart and centered, Field and Select are large. Every one of these props still takes the other values. Field and Select no longer require `size` (0.28.0 did).
- A Page that is the whole body takes the browser's margin off it and paints it in paper.
- `interspan/pages/roboto-mono.css` swaps in Roboto Mono with `data-mono="roboto"` on `html`.
- Header on a phone: the main action stays beside the menu, on the header's center line with the logo. It is the primary, or the first secondary when there is no primary. The menu holds the rest; a bracket action is still left out. With nothing else to hold, there is no menu.
- On a phone, an open menu, dialog or search no longer keeps a scrollbar gutter, so nothing moves sideways and the menu's sides stay even.
- Each GitHub release carries the packed package, so a version installs from its release before it is on npm.
- `npx interspan add` still copies a component's source, for when you change the component itself.

## 0.28.0 (2026-12-13)

One size for fields and buttons

- Breaking: Field and Select take `size`, small or large, required as on Button. Small is a small button's height (34 at 1440) with label-size words; large is a form's (44, body). A row of small controls is one height and one text size.
- Row takes `align="end"`, for controls under labels: their boxes end on one line.
- Footer on a desktop: group names stand on the foot of the logo's letters, and the first links share the note's first line, as the landing.

## 0.27.1 (2026-12-13)

Steadier menus, header and footer

A pass on the basics: every tooltip and hover card hovered and measured on every docs page, and every control clicked and driven by keyboard.

- HoverCard: when it fits neither below nor above, it takes the side with more room and stays inside the window. It is placed again when its content changes size.
- Command: Escape closes it even with words typed (a search field used to take the first Escape to clear itself).
- Header on a phone: the logo and the menu, on one center line. Actions move into the menu, the primary last and full width; a bracket action is left out on phones. A header whose only action is one primary keeps it, with no menu.
- The menu button centers on the header (0.27.0 had it on the words' baseline).
- Footer: group names stand on the logo's foot beside it. Links are trimmed to their capitals, 16 apart, 24 on a phone, 28 under a group's name. On a phone the legal line and the marks share one line, the marks on the right margin.
- Contents: a grid cell that holds only a rail leaves with it under the desktop width, so it opens no gap.

## 0.27.0 (2026-12-13)

Interspan's own install command

- Breaking: install with Interspan's own command, `npx interspan add button`. It copies the files from the package, with what they need, and installs their npm packages. `npx interspan list` shows every item; `npx interspan@<version>` pins one. No shadcn.
- Full-width controls fill their container: a full-width Button no longer stops at 440, so it ends with the fields above it. Callout, List and Checkbox or RadioGroup fill their container too.
- Steps, Clauses and Prose numbers set their top and are trimmed like their line, so they stand on its baseline in every engine, not only Chrome. Bullets center on the line where trimming is not supported.
- Tabs: the underline slides sideways to the tab you open; the panel swaps in place, with no rise.
- Tooltip and HoverCard sit beside their anchor again. Since 0.25.0 they opened in the window's top left corner.
- A code block fades at its right edge while more of a line waits there.
- Header: words and buttons on the right share one baseline. Footer: the legal line and words share a baseline; social marks start on the last column, under the last group; the note stops at one column, 16 under the logo's letters.
- Page: the document ends 168 above the footer on a desktop and 104 under the desktop width, as the landing.
- Contents rail rows are 20 apart at 1440. Clauses are 40 apart under the desktop width. A lead-size heading (h1 to h4) is 500.
- Docs nav: items 24 apart, groups 64.
- Line is lighter, the landing's hairline: oklch(0.921 0.001 90).

## 0.26.0 (2026-12-13)

Page spacing from the lab

More of the landing's values, measured against it at 1440, 1920 and 390. This release also carries the notes of 0.24.1 to 0.25.1, which shipped without a version bump.

- Page: the document starts 104 under the header on a desktop, 64 under the desktop width.
- Text: lead fills its column; only body and label keep the 440 measure.
- Clauses: a lead-size title is 500. The number hangs a gutter before the title, in faint ink. Under the desktop width the number stands in the line instead of hanging.
- Section gap on a phone is 64.
- Table: body rows are trimmed to their letters with 16 above and below; a caption is body size in soft.
- New font token `small` (11/16 at 1440, at most 12, 12 under the desktop width) and Text size small.
- Contents rail: small type, at most 224 wide, hidden under the desktop width.
- Footer: logo 24 high; groups take one half-column each, packed to the right edge; names soft and links ink at label size; no rule above the legal line, which stands 64 under the groups.

## 0.25.1 (2026-12-12)

Link arrows and lab-sized buttons

- A standalone Link always ends in an arrow, written by the component and hidden from screen readers. A subtle Link shows it only when it leaves the site.
- Clauses: paragraphs and the heading over them stand 24 apart, clauses 64 apart.
- A small button is drawn as the landing draws it: 44 less a whole-pixel band above and below, so 34 at 1440.

## 0.25.0 (2026-12-12)

One unit for every size

Interspan now takes its scale from the Respan landing page it came from.

- Breaking: one unit sets every space, size and type step. On a desktop it follows the window, `clamp(6.4px, 0.5556vw, 10px)`: 8 at 1440, 10 from 1800. Under 1100 it is 8. Values are named by their size at 1440.
- Breaking: type on a desktop is `max(floor, size at 1440 scaled by the unit)`, with line heights as ratios. Under 1100 sizes are fixed: display 28, title 22, heading and lead 18, body and reading 15, label and code 13, overline 12.
- Breaking: small buttons pad 12 (or 0.857em); large buttons pad 24 and stand 44, or five units on a wide screen.
- New space step 12, and Stack and Row take gap 12.
- `reading` is body size at line height 1.625 on a 68 character measure (`measure-reading` is 68ch).
- Phone margin 24.

## 0.24.1 (2026-12-12)

Key hints on buttons

- Kbd on a primary or bracket button is a faint cap in the button's text color; on a secondary button the cap is paper.

## 0.24.0 (2026-12-12)

Fields fill their container

- Breaking: Field and Select fill their container instead of stopping at the 440 measure. Set the width on what holds them.
- Field styles only its own label and input, so a button or editor placed in it keeps its own look.
- Tabs and Field set their own margin and padding, and Tabs, Tooltip and Accordion carry the arrive keyframes, so none of them needs base.css.
- `ink-soft` is darker in light (0.46, was 0.53), so secondary text reads clearly apart from `ink-muted`.

## 0.23.1 (2026-12-12)

A rail that stays in view

- The Contents rail fills its cell, so it stays in view while the text scrolls.

## 0.23.0 (2026-12-12)

Text set for long reading

- Prose and Clauses are set for long reading: new font token `reading` (15/24) on a new 600 measure, `measure-reading`. Clause headings follow the text's size. Pages set in Prose or Clauses get longer, looser lines.
- Contents takes `rail`: a list beside the text that stays under the header while the text scrolls, 12 high rows 20 apart that close up on a short window so the whole list stays in view. On a phone it is a plain list.

## 0.22.1 (2026-12-12)

Ruled lists in two columns

- A ruled List in two columns has the same rules as one column: a rule above the first row, a step of space under every row, and a rule under both items of the last row.

## 0.22.0 (2026-12-12)

Long documents: Clauses and Contents

- Clauses take `size`: "lead" sets clause headings at lead size, for long documents.
- Contents in two columns flow each column on its own, so a long item opens no gap beside it.
- A ruled List closes both ends with a rule, above the first item and under the last.

## 0.21.0 (2026-12-12)

Clauses numbered from the data

- Breaking: Clauses take their numbers from the data. A clause shows `number` as given ("1.", "5.1"), hanging in the gutter, or none for a preamble. Paragraphs are numbered only with `numbered`. `id` overrides the anchor, the slug of number and title by default.
- Button and Link pass on `data-*` props, for analytics, and `aria-label`, `aria-describedby`, `aria-controls`, `aria-expanded`, `aria-haspopup` and `aria-current`.
- Brand takes `logoSize`: `large` is 20 high, for a wordmark such as one drawn 96 by 20. A logo can be an svg or an img. New size token `logo-large`.
- The site footer puts the logo and note in column 1 and up to four groups on columns 2 to 4; on a phone the note stands over them. Footer links take `onClick` for a button that looks the same, such as Cookie settings. Social links take a muted `count`: 1.2K.
- Actions in the phone menu are full-width rows a finger high, on the menu's edge like the links above them.
- Tiles take `order` (`meta-title` puts the meta over the title) and `priority`, the number of tiles from the first that load at once. New ImageProvider renders every tile's image through your own, such as next/image with `fill`.
- New: LinkRow, a row of links with the page you are on marked, for the categories of an index.
- List: new `ruled` variant, a hairline between items, and `columns` 1 or 2.
- Table takes `header={false}` for rows with no column names. A screen reader still reads them.
- Every component stylesheet sits in `interspan.components`.
- Docs site: Install says how to keep an unlayered reset from beating Interspan.
- One focus mark: a 2px ring a step off the edge, from the keyboard only, on links, tabs, controls and rows. Select tells a click from the keyboard, like Field.
- New color `edge`: the line under Field, Select and OneTimeCode, 3:1 on paper. Placeholders are `ink-muted`.
- Figure: a loop has a Pause and Play control.
- Prose inline code and Field's textarea padding are on the space scale.
- Docs site: a skip link, one name per page in the header, nav, menu and search, and component names as you import them.
- Docs site: Install uses Steps, the Docs demo Pager and CodeGroup. The components index lists each lead.
- Docs site: the home showcase reads straight down on phones, with 44 tap areas under it.

## 0.20.0 (2026-12-12)

Muted ink, Mode as the root

- Font tokens resolve at every `.interspan` root, so a family set on `body` (next/font) is used. Inter stays the default, with a wider fallback stack.
- New color `ink-muted` for counts, times and meta, readable in both modes. Text takes `tone="muted"`.
- Breaking: Mode adds no padding, so it can be the page root.
- The components pass React 19's hooks lint with no errors or warnings. `npm run check` runs it.
- Docs site: Install says how to use your own font and the CSS without React. Type lists the tones.
- Docs site: CallToAction, CodeGroup, LinkCard and RadioGroup pages live at kebab-case addresses, so every link to them works.

## 0.19.0 (2026-12-12)

Eleven new components

- New: Tiles, Steps, CodeGroup, Select, Checkbox, RadioGroup, Pager, Breadcrumb, Clauses, CallToAction, LinkCard.
- Figure plays a silent loop from `video` and `poster`, and loads first with `priority`.
- CodeBlock takes a `title`. Section takes a `name` that heads column 1. Contents takes `columns`.
- Page: a menu button opens the navigation on phones and tablets. Header takes `actions`. Footer takes `logo`, link `groups`, `legal` and `social`.
- Button: new `plain` variant. LinkProvider lets every link use your router's Link.
- Tabs take `value`, `defaultValue` and `onValueChange`. OneTimeCode takes `value` and `onChange`, fits a 320 screen and keeps every pasted character.
- Dialog and Command close only on the veil. Tooltip and HoverCard show inside a dialog. Command options are links; rows are 44 on touch.
- Field shows a 2px rule for keyboard focus. Touch targets are 44. Callout and Sidenote are notes, not landmarks. Table takes a `caption` and long cells wrap.
- Styles sit in cascade layers `interspan.base` and `interspan.components`, so your own utilities win.
- Breaking: React 19 is required.
- Docs site: tighter copy, search metadata, share image, sitemap, a styled 404, a components index, and demos at /demos/.

## 0.18.0 (2026-12-12)

OneTimeCode and key caps

- New: OneTimeCode, one box per character for codes sent by email or text, digits only or letters and digits.
- Kbd is a small square cap on the wash, and takes keys by name: Enter shows ↵, Command ⌘, Escape esc, read out by name.
- Field is exactly one control high and its focus changes only the rule's color, so nothing moves on hover, focus, typing or autofill.
- Docs site: every props table names each optional prop's default.
- Contents marks the part being read and takes you to a part on click, in the window or in a box that scrolls.
- Docs site: the Article example is the opening of the Span-03 post, scrolling in its stage with its contents following along.
- Docs site: the home hero and overview say what Interspan has, without comparing it to other libraries.

## 0.17.0 (2026-12-12)

Skills and a footer note

- Footer takes a note with links and a logo in it. A logo stands at the note's capital height.
- Bullets sit 16 from their text, closer than numbers.
- Docs site: Craft is Skills, with parts named Typography, Emphasis, Motion, Interaction and Stability.
- Docs site: examples have even padding; Pricing puts its questions under the plans.
- Docs site: the home hero says why Interspan exists.
- Rows sit 16 above and below their text, down from 24.
- Docs site: tighter spacing pass. Titles sit 24 above their lead, example stages are 144 tall, Sign in keeps its secondary actions in the form, the overview body has room between paragraphs.
- Docs site: the Skills page says how to install and use the skill, with copyable /interspan requests; SKILL.md says what build, review, fix and explain do.

## 0.16.0 (2026-12-12)

Light and dark as a mode

- Breaking: light and dark are a mode, so theme is free for named themes later. Theme is Mode, ThemeSwitch is ModeSwitch, ThemeName is ModeName, useTheme and chooseTheme are useMode and chooseMode, themeScript is modeScript. The attribute is data-mode and the saved key interspan-mode. The registry item is mode.
- Tab panels arrive only when someone switches. Nothing moves when a page loads.
- Page takes links for the header. They hide on a phone.
- Docs site: the saved mode is set in the head before the first paint, so pages never flash the other mode. The mono font is preloaded.
- Docs site: Docs, Components and Craft in the header. Home buttons say Read the docs and Browse components. Each example names the components it is made of, each linked.

## 0.15.0 (2026-12-12)

The docs site stands on its own

- Breaking: Footer takes a note and links, on one line. Its brand and groups are gone.
- Page takes a footer.
- The docs site stands on its own: Interspan in the header, Respan in the footer note.
- Overview rewritten, with a Fine print section.
- The home stage follows the page's light or dark.
- Changelog page, and the version in the footer.
- Pinned installs: every release is also served at r/<version>/.

## 0.14.0 (2026-12-12)

Command

- Command: a ⌘K menu that opens pages, copies values and runs actions.
- Page takes a search slot in its header.
- copyText, useTheme and chooseTheme are exported.

## 0.13.1 (2026-12-12)

Focus and hit areas

- Dialog focuses its first field when it opens. Its backdrop uses the new shade token.
- Inline copy chips and swatches have a 24 px hit area.
- External links open in a new tab.

## 0.13.0 (2026-12-12)

Tabs variants

- Breaking: Tabs needs a variant, line or switch.
- Numbered lists set their numbers on the text's baseline.

## 0.12.0 (2026-12-12)

The name Interspan

- Breaking: the package is interspan, imported from interspan/pages. Classes and variables use the interspan prefix.
- Motion tokens, a keyboard focus ring and fixed browser defaults.
- Craft: the rules the system is built on, installable as a skill.

## 0.11.0 (2026-12-12)

A choice of mono

- The mono font is a choice: Respan Mono or Roboto Mono, saved per visitor.

## 0.10.0 (2026-12-12)

Respan Mono

- Respan Mono is the system's mono, with downloadable fonts.

## 0.9.0 (2026-12-12)

ThemeSwitch

- ThemeSwitch: light, dark or system, set before the page paints.
- CodeBlock scrolls its code beside an always visible Copy.

## 0.8.0 (2026-12-12)

Bring your own brand

- Breaking: Header, Footer and Page take a brand. No logo ships in the package.

## 0.7.0 (2026-12-12)

Tooltip and HoverCard

- Tooltip and HoverCard.

## 0.6.0 (2026-12-12)

Copy anything

- Inline code copies on click. Every token, value and swatch is copyable.

## 0.5.1 (2026-12-12)

Warning reads orange

- Warning is lighter so it reads orange.

## 0.5.0 (2026-12-12)

Colors in OKLCH

- Colors are written in OKLCH. The token build fails on a color outside sRGB or text under 4.5 to 1.

## 0.4.0 (2026-12-12)

Dark theme

- Dark theme, Theme, Prose, Rows and Contents.

## 0.3.0 (2026-12-12)

One file per component

- One file and one stylesheet per component, installable with a copy command.

## 0.2.0 (2026-12-12)

Layout, text and overlays

- Breaking: tokens and props renamed by category.
- Grid, Cell, Section, Separator, List, Quote, Callout, Figure, Kbd, Field, Tabs, Accordion, Dialog and Footer.

## 0.1.0 (2026-12-12)

First release

- Tokens, Text, Stack, Row, Button, Link, Table, Code and the docs site built from them.
