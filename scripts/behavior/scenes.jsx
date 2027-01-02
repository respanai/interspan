// Small pages that put a component where it can go wrong: with a page that refuses, with new data while in use, inside
// another component. Written once and built for React and Solid. scripts/measure-behavior.mjs uses each with a real
// pointer and keyboard, and says what must be true.
import * as I from "interspan-under-test";
import { BarChart, ChartPanel, Heatmap, LineChart, NextLevel, PresenceMap, RadarChart, Sparkline, Stat, Summary, TopLists, Versus } from "interspan-under-test/charts";
import { mount, once, useValue } from "framework";

const { Button, Checkbox, Command, Dialog, Field, FieldError, Heading, Menu, Nav, OneTimeCode, Page, Picker, PictureCrop, Popover, RadioGroup, Row, Rows, Segmented, Select, Slider, Stack, Steps, Stepper, Switch, Table, Tabs, Text } = I;

/** What the page was told, in order. */
window.told = [];
const tell = (name) => (value) => window.told.push(value === undefined ? name : `${name} ${value}`);
const nothing = () => {};
const three = ["One", "Two", "Three"].map((label) => ({ value: label.toLowerCase(), label }));
/** A page that asks for its data again and gets new objects with the same names. */
const usePolled = () => {
  const [count, set] = useValue(0);
  window.poll = () => set((n) => n + 1);
  return count;
};
const Open = (props) => <Button variant="secondary" onClick={props.onClick}>Open</Button>;

/** Dates as Safari writes them, "Nov 3 at 6:56 PM" where Chromium has a comma. There is no Safari to run here. */
const asSafari = () => {
  const own = Object.getOwnPropertyDescriptor(Intl.DateTimeFormat.prototype, "format").get;
  Object.defineProperty(Intl.DateTimeFormat.prototype, "format", { configurable: true, get() { return (at) => own.call(this)(at).replace(/, (?=\d+:\d\d)/, " at "); } });
};

const panelRows = Array.from({ length: 120 }, (_, i) => ({ route: `route-${i + 1}`, cost: (i * 37) % 120, calls: i === 3 ? null : i + 0.25 }));
panelRows[0].route = "=SUM(A1)";

const update = (title) => (
  <Page brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#" layout="app" header="side" phoneHeader="title"
    actions={<Button variant="secondary" leftIcon={<svg viewBox="0 0 16 16" />} onClick={nothing}>New chat</Button>}
    links={[{ name: "Inbox", href: "/inbox" }]}
    update={{ name: "Reload to update", short: "Update", onSelect: tell("update") }}
    account={{ name: "Ada", items: [{ name: "Settings", href: "/settings" }] }}>
    <Heading title={title} />
    <Text>Text</Text>
  </Page>
);
const scenes = {
  // An app with no bar over its work on a phone: the action and the menu stand in the title's row.
  phoneHeader: () => (
    <Page brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#" layout="app" header="side" phoneHeader="title"
      actions={<Button variant="secondary" leftIcon={<svg viewBox="0 0 16 16" />} onClick={() => tell("new")()}>New chat</Button>}
      nav={{ groups: [{ name: "Work", items: [{ name: "Logs", href: "/logs" }] }], current: "/logs" }}>
      <Heading title="Recall on the very longest calls" back={{ name: "Plans", href: "#plans" }} description="What it is for."
        actions={<><Button onClick={nothing}>Sync</Button><Button onClick={nothing}>New step</Button></>} />
      {Array.from({ length: 80 }, (_, i) => <Text>{`Step ${i + 1}`}</Text>)}
    </Page>
  ),
  // A person's page: its title is the name on their card.
  profileHeader: () => (
    <Page brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#" layout="app" header="side" phoneHeader="title"
      actions={<Button variant="secondary" leftIcon={<svg viewBox="0 0 16 16" />} onClick={nothing}>New chat</Button>}
      nav={{ groups: [{ name: "Work", items: [{ name: "People", href: "/people" }] }], current: "/people" }}>
      <I.ProfileHeader name="Maya Patel" back={{ name: "People", href: "#people" }} scene={{ art: "crown", tier: "epic" }} decoration={{ art: "crown", tier: "epic" }}
        facts={["Platform", "San Francisco"]} actions={<Button size="small" onClick={nothing}>Ask</Button>} stats={[{ name: "Level", value: 12, note: "60 XP to 13", part: 0.75 }, { name: "Streak", value: 41 }]} />
      {Array.from({ length: 80 }, (_, i) => <Text>{`Step ${i + 1}`}</Text>)}
    </Page>
  ),
  // What a finger meets on its way across the page: rows that swipe and a part that scrolls sideways.
  menuSwipe: () => (
    <Page brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#" layout="app" header="side" phoneHeader="title"
      nav={{ groups: [{ name: "Work", items: [{ name: "Logs", href: "/logs" }] }], current: "/logs" }}>
      <Heading title="Work" />
      <Rows label="Chats" items={[{ id: "one", title: "One", onOpen: tell("open"), actions: [{ label: "Archive", icon: <svg viewBox="0 0 16 16" />, onSelect: tell("archive") }] }]} />
      <div id="wide" style={{ "overflow-x": "auto", overflowX: "auto" }}><div style={{ width: "1000px", height: "40px" }} /></div>
      {Array.from({ length: 80 }, (_, i) => <Text>{`Step ${i + 1}`}</Text>)}
    </Page>
  ),
  // A list, a detail opened from it, and a panel over the detail: what a swipe goes back from.
  swipeBack: () => {
    const [at, set] = useValue("list"), [panel, show] = useValue("");
    const go = (to) => { history.pushState({}, "", `?at=${to}`); set(to); };
    return (
      <Page brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#" layout="app" header="side" phoneHeader="title"
        nav={{ groups: [{ name: "Work", items: [{ name: "Logs", href: "/logs" }] }], current: "/logs" }}>
        {at() === "list" ? <Heading title="Work" /> : <div onClick={(e) => { if (e.target.closest(".interspan-heading-back")) { e.preventDefault(); go("list"); } }}><Heading as="h1" title="One" back={{ name: "Work", href: "?at=list" }} actions={<Button onClick={() => show("list")}>Details</Button>} /></div>}
        {at() === "list" ? <Rows label="Chats" items={Array.from({ length: 60 }, (_, i) => ({ id: `row-${i}`, title: `Row ${i + 1}`, onOpen: () => go("one") }))} /> : <I.Dock panel={panel() ? <I.Inspector title={panel() === "list" ? "Threads" : "Thread"} onClose={() => show("")} onBack={panel() === "thread" ? () => show("list") : undefined}><I.InspectorSection name="Facts"><Button onClick={() => show("thread")}>Open thread</Button></I.InspectorSection></I.Inspector> : undefined}><Text>The detail</Text></I.Dock>}
      </Page>
    );
  },
  // Every kind of row that a long press answers on, and a pointer fills.
  rowFills: () => {
    const icon = () => <svg viewBox="0 0 16 16"><path d="M2 2h12v12H2z" /></svg>, menu = [{ name: "Mute", onSelect: nothing }], row = (name, more) => ({ name, href: `#${name}`, icon: icon(), actions: menu, ...more });
    return (
      <Page brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#" layout="app" header="side" phoneHeader="title"
        links={[{ name: "Inbox", href: "#Inbox", icon: icon(), actions: menu }]}
        nav={{ groups: [
          { name: "Channels", open: true, onOpenChange: nothing, actions: menu, items: [row("general", { open: true, items: [{ name: "thread", href: "#thread", actions: menu, open: true, items: [{ name: "subthread", href: "#subthread", actions: menu }] }] }), row("random", { badge: { label: "3", tone: "unread" } })] },
        ], current: "#Logs" }}>
        <Heading title="Work" />
        <Rows label="Chats" items={[{ id: "one", title: "Row one", description: "First words", trail: "9:02 AM", onOpen: nothing, actions: [{ label: "Archive", icon: icon(), onSelect: nothing }], menu }]} />
        <Table label="People" columns={[{ name: "Name" }, { name: "Role" }]} rows={[{ id: "a", cells: ["Ada", "Editor"], onOpen: nothing, menu }]} />
        <I.Tiles columns={3} ratio="16:9" items={[{ href: "#tile", src: "data:image/gif;base64,R0lGODlhAQABAAAAACw=", title: "Tile", menu }]} />
        <I.ContextMenu label="Card" items={menu}><div id="card" style={{ padding: "16px" }}>Card</div></I.ContextMenu>
        <I.MessageRun role="user" author="Bo">
          <I.MessageRunItem floatingActions actions={<Menu longPress label="Actions" icon={icon()} items={menu} />}>First message</I.MessageRunItem>
          <I.MessageRunItem floatingActions actions={<Menu longPress label="Actions" icon={icon()} items={menu} />}>Second message</I.MessageRunItem>
        </I.MessageRun>
      </Page>
    );
  },
  // Everything a page can do beside its title: words on a desktop, icons on a phone.
  pageActions: () => {
    const all = [{ value: "all", label: "Everyone" }, { value: "me", label: "Me" }];
    return (
      <Page brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#" layout="app" header="side" phoneHeader="title"
        actions={<Button variant="secondary" leftIcon={<svg viewBox="0 0 16 16" />} onClick={nothing}>New chat</Button>}
        nav={{ groups: [{ name: "Work", items: [{ name: "Logs", href: "/logs" }] }], current: "/logs" }}>
        <Heading title="Work" actions={<I.PageActions
          views={{ label: "Shown", value: "all", options: all, onChange: tell("view") }}
          filters={[{ label: "Owner", value: "me", options: all, onChange: tell("owner") }, { label: "Box", value: "all", options: all, onChange: tell("box") }]}
          search={{ label: "Search work", placeholder: "Search", value: "", onChange: tell("query") }}
          actions={[{ name: "Upload", onSelect: tell("upload") }, { name: "New plan", primary: true, onSelect: tell("new") }]} />} />
        <Text>Rows</Text>
      </Page>
    );
  },
  // Something waits in the menu, and its button says so.
  menuMark: () => (
    <Page brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#" layout="app" header="side" phoneHeader="title" attention="2 need attention"
      nav={{ groups: [{ name: "Work", items: [{ name: "Logs", href: "/logs" }] }], current: "/logs" }}>
      <Heading title="Work" />
    </Page>
  ),
  // The page's own icons at the end of its title's row, the last with a tooltip.
  phoneHeaderIcons: () => (
    <Page brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#" layout="app" header="side" phoneHeader="title"
      actions={<Button variant="secondary" leftIcon={<svg viewBox="0 0 16 16" />} onClick={nothing}>New chat</Button>}
      nav={{ groups: [{ name: "Work", items: [{ name: "Logs", href: "/logs" }] }], current: "/logs" }}>
      <Heading title="Work" actions={<><Button variant="plain" label="Search" icon={<svg viewBox="0 0 16 16" />} onClick={nothing} /><Button variant="plain" label="More" icon={<svg viewBox="0 0 16 16" />} onClick={nothing} /></>} />
    </Page>
  ),
  // A new version waits, on a page with a short title and on one with a long one.
  updateButton: () => update("Work"),
  updateButtonTight: () => update("Recall on the very longest calls"),
  // A primary action alone over the places: a filled row on a desk, at the foot of the open menu on a phone.
  primaryAction: () => (
    <Page brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#" layout="app" header="side" phoneHeader="title"
      actions={<Button variant="primary" leftIcon={<svg viewBox="0 0 16 16" />} onClick={nothing}>New chat</Button>}
      links={[{ name: "Inbox", icon: <svg viewBox="0 0 16 16" />, href: "/inbox" }]}
      nav={{ groups: [{ name: "Work", items: [{ name: "Logs", href: "/logs" }] }], current: "/logs" }}>
      <Heading title="Work" />
    </Page>
  ),
  // The search: beside the logo in the sidebar on a desk, at the foot of the open menu on a phone.
  phoneSearch: () => (
    <Page brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#" layout="app" header="side" phoneHeader="title" sidebarSearch="brand"
      search={<Command icon={<svg viewBox="0 0 16 16" />} placeholder="Jump to…" items={[{ group: "Pages", title: "Logs", href: "#logs" }]} />}
      actions={<Button variant="primary" leftIcon={<svg viewBox="0 0 16 16" />} onClick={nothing}>New chat</Button>}
      links={[{ name: "Inbox", icon: <svg viewBox="0 0 16 16" />, href: "#inbox" }]}
      nav={{ groups: [{ name: "Work", items: [{ name: "Logs", href: "#logs" }] }], current: "#logs" }}
      account={{ name: "ada", href: "#ada", avatar: {}, items: [{ name: "Settings", href: "#settings" }] }}>
      <Heading title="Work" />
    </Page>
  ),
  // More places than the window holds, until most of them go.
  scrollFade: () => {
    const [many, setMany] = useValue(true);
    window.few = () => setMany(false);
    return (
      <Page brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#" layout="app" header="side"
        nav={{ groups: [{ name: "Work", items: Array.from({ length: many() ? 60 : 3 }, (_, i) => ({ name: `Place ${i}`, href: `/${i}` })) }], current: "/none" }}>
        <Heading title="Work" />
      </Page>
    );
  },
  // A list longer than the window, with unread rows at both ends and in the middle.
  unreadAway: () => {
    const [read, setRead] = useValue(false);
    window.read = setRead;
    const unread = { label: "Unread", tone: "unread" };
    const at = (i) => ({ name: `Place ${i}`, href: `#${i}`, ...(!read() && [1, 30, 50, 55].includes(i) ? { badge: unread, trail: "2 h" } : {}), ...(i === 2 ? { strong: true } : {}) });
    return (
      <Page brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#" layout="app" header="side" phoneHeader="title" menuSide="start"
        actions={<Button variant="secondary" onClick={nothing}>New chat</Button>} links={[{ name: "Inbox", href: "/inbox", unread: 4 }]}
        nav={{ groups: [{ name: "First", items: Array.from({ length: 30 }, (_, i) => at(i)) }, { name: "Second", items: Array.from({ length: 30 }, (_, i) => at(i + 30)) }], current: "/none" }}>
        <Heading title="Work" />
        <I.Separator label="14 new messages" tone="unread" />
      </Page>
    );
  },
  // Groups whose names open and close them, held by the page.
  foldingGroups: () => {
    const [open, setOpen] = useValue({ Channels: true, DMs: false, Boxes: false });
    const [here, go] = useValue("/general");
    window.go = go;
    const fold = (name) => ({ name, open: open()[name], onOpenChange: (to) => { tell(name)(to); setOpen({ ...open(), [name]: to }); } });
    return (
      <Page brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#" layout="app" header="side"
        nav={{ current: here(), groups: [
          { ...fold("Channels"), onAction: () => tell("add")(), actionLabel: "New channel", items: [
            { name: "general", href: "/general" },
            { name: "design", href: "/design", badge: { label: "3", tone: "unread" }, actions: [{ name: "Mute", onSelect: nothing }] },
            { name: "random", href: "/random", actions: [{ name: "Mute", onSelect: nothing }] },
            { name: "beta", href: "/beta", badge: { label: "Beta", tone: "neutral" } },
            { name: "Archive", items: [{ name: "2025", href: "/2025" }] },
          ] },
          { ...fold("DMs"), items: [{ name: "Maya", href: "/maya" }] },
          { ...fold("Boxes"), items: [] },
          { name: "Work", href: "/work", items: [{ name: "Logs", href: "/logs" }] },
        ] }}>
        <Text>general</Text>
      </Page>
    );
  },
  // Pages that stay in view under a page, on a line, from everywhere.
  openItems: () => {
    const [open, setOpen] = useValue(true);
    const [here, go] = useValue("/other");
    window.go = go;
    const icon = () => <svg viewBox="0 0 16 16" />;
    return (
      <Page brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#" layout="app" header="side"
        nav={{ current: here(), groups: [
          { name: "Channels", open: open(), onOpenChange: setOpen, items: [
            { name: "general", href: "/general", icon: icon(), actions: [{ name: "Mute", onSelect: nothing }], open: true, items: [
              { name: "Same name", href: "/general/1" },
              { name: "Same name", href: "/general/2", badge: { label: "Unread", tone: "unread" } },
            ] },
            { name: "design", href: "/design", icon: icon(), open: true, items: [{ name: "Read", href: "/design/1" }] },
            { name: "random", href: "/random", icon: icon(), open: true, items: [] },
            { name: "other", href: "/other", icon: icon(), items: [{ name: "Inside", href: "/other/1" }] },
          ] },
        ] }}>
        <Text>general</Text>
      </Page>
    );
  },
  // Every kind of row that ends in something, for the one column they end in.
  rowEnds: () => {
    const icon = () => <svg viewBox="0 0 16 16" />, unread = { label: "Unread", tone: "unread" }, away = { label: "OOO", tone: "warning" }, actions = [{ name: "Mute", onSelect: nothing }];
    const rows = (kind) => [
      { name: `${kind} unread`, href: `/${kind}/1`, icon: icon(), badge: unread },
      { name: `${kind} unread, menu`, href: `/${kind}/2`, icon: icon(), badge: unread, actions, open: true, items: [
        { name: `${kind} thread unread`, href: `/${kind}/3`, badge: unread }, { name: `${kind} thread unread, menu`, href: `/${kind}/4`, badge: unread, actions }] },
      { name: `${kind} tag`, href: `/${kind}/5`, icon: icon(), badge: away }, { name: `${kind} tag, menu`, href: `/${kind}/6`, icon: icon(), badge: away, actions },
      { name: `${kind} face`, href: `/${kind}/7`, icon: <I.Avatar name="Maya" size="small" kind="person" />, badge: unread },
      { name: `${kind} folder`, icon: icon(), badge: unread, items: [{ name: `${kind} inside`, href: `/${kind}/8`, badge: unread, actions }] },
    ];
    return <Page brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#" layout="app" header="side" search={<I.Command items={[]} />} actions={<I.Button icon={icon()} iconRight={<I.Kbd>N</I.Kbd>}>New chat</I.Button>}
      links={[{ name: "Inbox", href: "/inbox", icon: icon(), unread: 3 }, { name: "People", href: "/people", icon: icon() }]}
      nav={{ current: "/none", groups: [
        { name: "Channels", open: true, onOpenChange: nothing, onAction: nothing, actions, items: rows("channel") },
        { name: "People", items: rows("person").filter((r) => !r.actions) },
      ] }}>
      <Text>Work</Text>
    </Page>;
  },
  // A sidebar its handle closes and opens, and a key of the app's own.
  sidebarHandle: () => {
    const [open, setOpen] = useValue(true);
    window.setOpen = setOpen;
    return (
      <Page brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#" layout="app" header="side" phoneHeader="title"
        sidebar={{ open: open(), onOpenChange: (to) => { tell(to ? "open" : "close")(); setOpen(to); } }}
        nav={{ groups: [{ name: "Work", items: [{ name: "Logs", href: "#logs" }] }], current: "#logs" }}>
        <Heading title="Work" />
      </Page>
    );
  },
  // Steps done here among the pages at a sidebar's foot, and in the header's menu.
  sidebarActions: () => (
    <Page brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#" layout="app" header="side" nav={{ groups: [{ name: "Work", items: [{ name: "Logs", href: "/logs" }] }], current: "/logs" }}
      secondary={[{ name: "Docs", icon: <svg />, href: "#docs" }, { name: "Retry connection", icon: <svg />, onSelect: () => tell("retry")(document.querySelector(".interspan-menu[data-open]") ? "over" : "after") }, { name: "Reload", onSelect: () => tell("reload")() }]}>
      <Text>Logs</Text>
    </Page>
  ),
  // An app's menu on a phone: long names, with an icon, a badge or neither, and a group with a button and one without.
  phoneMenu: () => {
    const long = (name) => `${name} that goes on for much longer than any phone is wide`;
    return <Page brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#" layout="app" header="side" secondary={[{ name: "Docs", icon: <svg />, href: "#docs" }]}
      links={[{ name: "Inbox", href: "/inbox", icon: <svg />, unread: 120 }, { name: "People", href: "/people", icon: <svg />, unread: 0 }]}
      nav={{ current: "/a", groups: [
        { name: "Chats", onAction: nothing, items: [
          { name: long("Unread"), href: "/a", icon: <svg />, badge: { label: "Unread", tone: "unread" }, actions: [{ name: "Archive", onSelect: nothing }] }, { name: "Read", href: "/b", icon: <svg /> }] },
        { name: long("Project"), items: [{ name: long("Plain"), href: "/c" }, { name: long("Badge"), href: "/d", badge: { label: "New", tone: "neutral" } }, { name: long("Folder"), icon: <svg />, items: [{ name: "Inside", href: "/e" }] }] },
        { name: long("Closed"), open: false, onOpenChange: nothing, items: [{ name: "Hidden", href: "/g" }] },
        { name: "Open", open: true, onOpenChange: nothing, onAction: nothing, items: [{ name: "Last", href: "/f" }] },
      ] }}>
      <Text>Chats</Text>
    </Page>;
  },
  decorations: () => {
    const [worn, wear] = useValue("bolts");
    const count = usePolled();
    const pick = (value) => { tell("wear")(value); if (value !== "leaves") wear(() => value); };
    return <Stack>
      <I.DecorationPicker label="Decoration" name={`Maya ${count()}`} value={worn()} onChange={pick} items={[
        { art: "bolts", tier: "rare", name: "Bolts", earned: true }, { art: "leaves", tier: "common", name: "Leaves", earned: true },
        { art: "crown", tier: "legendary", name: "Crown", earned: count() > 0, description: "First" }]} />
      <div id="face"><I.DecorationPicker label="Frame" hideLabel part="face" name="Maya" value={undefined} onChange={tell("face")} items={[{ art: "bolts", tier: "rare", name: "Frame bolts", earned: true }]} /></div>
      <div id="banner"><I.DecorationPicker label="Background" hideLabel part="banner" name="Maya" value="bolts" onChange={nothing} items={[{ art: "bolts", tier: "rare", name: "Background bolts", earned: true }]} /></div>
      <div id="face-on"><I.DecorationPicker label="Frame" hideLabel part="face" other={{ art: "leaves", tier: "common" }} name="Maya" value={null} onChange={nothing} items={[{ art: "bolts", tier: "rare", name: "On theirs", earned: true }]} /></div>
      <div id="banner-behind"><I.DecorationPicker label="Background" hideLabel part="banner" other={{ art: "leaves", tier: "common" }} name="Maya" value="bolts" onChange={nothing} items={[{ art: "bolts", tier: "rare", name: "Behind theirs", earned: true }]} /></div>
      <I.NewAwards label="New" items={[{ art: "mug", name: "Early", count: 6, tier: "common", description: "Before nine" }, { art: "flag", name: "Goal", count: 5, was: 4 }, { art: "honorGoat", tier: "honor", name: "GOAT", count: 1, description: "Ever" }]} />
      <I.Award tier="honor" art="honorCrown" name="Top eng" count={2} href="#maya" />
      <I.Award tier="honor" art="honorTen" name="10x engineer" count={1} />
      <I.Award tier="honor" art="honorOne" name="Month" count={count()} size="large" description="First" />
    </Stack>;
  },
  // Pixel pictures that move: in sight, past the end of the window, and small.
  moving: () => {
    const [art, wear] = useValue("crown");
    return <div style={{ padding: "24px", width: "600px" }}>
      <Button variant="secondary" onClick={() => wear(() => "leaves")}>Wear</Button>
      <I.ProfileBanner decoration={{ art: art(), tier: "epic" }}><I.Avatar name="Maya" size="profile" showName decoration={{ art: art(), tier: "epic" }} /></I.ProfileBanner>
      <I.Avatar name="Alex" size="large" decoration={{ art: "crown", tier: "epic" }} />
      <I.DecorationPicker label="Decoration" name="Maya" value="bolts" onChange={nothing} items={[
        { art: "bolts", tier: "rare", name: "Bolts", earned: true }, { art: "leaves", tier: "common", name: "Leaves", earned: true }, { art: "stars", tier: "rare", name: "Stars", earned: false }]} />
      <div style={{ height: "2000px" }} />
      <div id="far"><I.ProfileBanner decoration={{ art: "stars", tier: "rare" }} /></div>
    </div>;
  },
  // What is known about a person, over their picture and name in parts that draw both.
  people: () => {
    const [chosen, choose] = useValue("maya");
    const card = (id) => <a href={`#card-${id}`} onClick={(e) => e.preventDefault()}>{`About ${id}`}</a>;
    return <div style={{ padding: "160px 24px 0", width: "480px" }}>
      <I.MessageRun role="user" author="Ada" authorHref="#ada" authorMarks={<I.Award name="MVP" art="medal" tier="epic" count={1} />} authorPreview={card("ada")}><I.MessageRunItem>Hello</I.MessageRunItem></I.MessageRun>
      <p id="press"><I.PressCard label="Bo" card={<I.ProfileCard name="Bo" facts={["Design"]} scene={{ art: "crown", tier: "epic" }} actions={<Button size="small" href="#bo">Profile</Button>} links={<Button size="small" variant="plain" label="Chat" icon={<svg />} href="#chat" />} />}><I.Avatar name="Bo" showName /></I.PressCard></p>
      <p id="taken"><a href="#row"><I.PressCard label="Cy" card="About cy"><I.Avatar name="Cy" showName /></I.PressCard></a></p>
      <p id="worn"><a href="#kim"><I.HoverCard title="About kim"><I.Avatar name="Kim" showName marks={<I.Award name="MVP" art="medal" tier="epic" count={1} />} /></I.HoverCard></a></p>
      <div id="table"><I.Table label="Team" columns={["Name", "Role", "Note"]} rows={[[<I.HoverCard title="About lee"><I.Avatar name="Lee" showName marks={["MVP", "On time", "Early"].map((name) => <I.Award name={name} art="medal" tier="epic" count={1} />)} /></I.HoverCard>, "Engineering and design", "A long line of words that asks for all of the room there is"]]} /></div>
      <div id="choose"><I.Rows label="Team" value={chosen()} onChange={(value) => { tell("choose")(value); choose(() => value); }} items={[
        { value: "maya", title: "Maya", description: "Design", avatar: { name: "Maya", preview: card("maya") } },
        { value: "alex", title: "Alex", avatar: { name: "Alex", preview: card("alex") } }, { value: "sam", title: "Sam" }]} /></div>
      <div id="open"><I.Rows label="People" items={[{ id: "noor", title: "Noor", onOpen: () => tell("open")("noor"), avatar: { name: "Noor", preview: card("noor") } }]} /></div>
      <div id="across"><I.Rows across label="Mail" items={["Zoe", "Ian"].map((name) => ({ id: name, title: name, topic: "Topic", trail: "9:02", badge: { tone: "unread", label: "Unread" }, onOpen: nothing, avatar: { name, preview: card(name) }, actions: name === "Ian" ? [{ label: "Archive", icon: <svg />, onSelect: nothing }] : undefined }))} /></div>
    </div>;
  },
  // A year of days with one huge one, a few of them, hours, and one still loading.
  heat: () => {
    const start = Date.parse("2026-01-01");
    const days = Array.from({ length: 364 }, (_, i) => ({ day: new Date(start + i * 864e5).toISOString().slice(0, 10), value: i === 200 ? 90000 : i % 10, id: i })).filter((row) => row.value);
    days.push({ day: "2026-12-31", value: 4, id: 364 });
    return <div id="heat" style={{ width: "900px" }}>
      <Heatmap label="Days" by="day" data={days} partial onSelect={(row) => tell("day")(row.id)} />
      <Heatmap label="Alike" by="day" data={[{ day: "2026-12-29", value: 3 }, { day: "2026-12-31", value: 3 }]} timeZone="UTC" />
      <Heatmap label="Hours" by="hour" data={[{ weekday: 1, hour: 14, value: 2 }, { weekday: 3, hour: 9, value: 1 }]} timeZone="UTC" onSelect={(row) => tell("hour")(row.hour)} />
      <Heatmap label="Loading" by="day" data={undefined} />
      <Heatmap label="Empty" by="day" data={[]} />
      <Heatmap label="Week" by="week" data={[{ day: "2026-12-27", value: 9 }, { day: "2026-12-28", value: 4 }, { day: "2026-12-30", value: 1 }, { day: "2026-12-31", value: 0, off: "Away" }]} standard={4} partial onSelect={(row) => tell("week")(row.day)} />
      <Heatmap label="New year" by="day" data={[{ day: "2026-12-30", value: 0, off: "Away" }, { day: "2026-12-31", value: 2, messages: 2, commits: 0, off: "Away" }, { day: "2027-01-01", value: 5, messages: 4, commits: 1 }]} parts={[{ key: "messages", name: "Messages" }, { key: "commits", name: "Commits" }]} partial />
    </div>;
  },
  // Two weeks of stretches: one past midnight, one in the hour the clocks give back, and one of a minute. Then one still loading.
  presenceMap: () => {
    const at = (time) => Date.parse(time), span = (start, end, presence = "active") => ({ start: at(start), end: at(end), presence });
    const data = [span("2026-10-27T10:55:00-07:00", "2026-10-27T11:05:00-07:00"), span("2026-10-27T11:05:00-07:00", "2026-10-27T12:00:00-07:00", "away"), span("2026-10-27T23:30:00-07:00", "2026-10-28T00:30:00-07:00"), span("2026-11-01T01:50:00-07:00", "2026-11-01T01:10:00-08:00"), span("2026-11-02T09:00:00-08:00", "2026-11-02T09:01:00-08:00")];
    return <div id="presence" style={{ width: "342px" }}>
      <PresenceMap label="Ada" first="2026-10-26" last="2026-11-04" data={data} timeZone="America/Los_Angeles" />
      <PresenceMap label="Loading" first="2026-10-26" last="2026-11-04" data={undefined} timeZone="America/Los_Angeles" />
      <Heatmap by="hour" label="Hours" data={[]} timeZone="America/Los_Angeles" />
    </div>;
  },
  radar: () => {
    const [chosen, choose] = useValue("B");
    const parts = [["A", 100], ["B", 50], ["C", 0], ["D", 140], ["E", 60], ["F", 40]].map(([name, value]) => ({ name, value }));
    return <div id="radar" style={{ width: "342px" }}>
      <RadarChart label="All" names={{ own: "You", middle: "Typical" }} data={parts} value={chosen()} onChange={(name) => choose(() => name)} />
      <RadarChart label="Open" names={{ own: "You", middle: "Typical" }} data={parts.map((p) => (p.name === "C" ? { ...p, value: null } : p))} />
      <RadarChart label="Loading" names={{ own: "You", middle: "Typical" }} data={parts.map((p) => ({ name: p.name, value: undefined }))} />
      <RadarChart label="Against" names={{ own: "You", middle: "Ken" }} data={parts} against={parts.map((p) => ({ name: p.name, value: p.name === "C" ? null : 50 }))} />
      <Versus label="Two" own={{ name: "You" }} other={{ name: "Ken" }} rows={[{ name: "A", own: 80, other: 40 }, { name: "B", own: 50, other: 50 }, { name: "C", own: 20, other: null }]} />
      <NextLevel label="Speed" value={50} next={60} how="Merge in 4h, now 5h" />
    </div>;
  },
  datePicker: () => <div id="day"><Field label="Day" type="date" name="day" defaultValue="2026-11-12" /></div>,
  // Two years of days, and one of them at a time.
  heatStandard: () => {
    const week = (best) => [0, best / 10, best / 8, best / 4, best * 0.4, best / 2, best].map((value, i) => ({ day: `2026-11-0${i + 1}`, value }));
    return <div id="heat" style={{ width: "900px" }}>
      <div id="low"><Heatmap label="Low" by="day" data={week(1)} standard={4} /></div>
      <div id="high"><Heatmap label="High" by="day" data={week(4)} standard={4} /></div>
    </div>;
  },
  heatYears: () => {
    const [year, setYear] = useValue(2026);
    window.showYear = (next) => setYear(() => next);
    const days = Array.from({ length: 367 }, (_, i) => ({ day: new Date(Date.parse("2026-01-01") + i * 864e5).toISOString().slice(0, 10), value: i % 10 }));
    return <div id="heat" style={{ width: "342px" }}>
      <Heatmap label="Days" by="day" data={days} year={year()} partial onSelect={(row) => tell("day")(row.day)} />
      <div style={{ height: "4000px" }} />
    </div>;
  },
  // Something lies over the page, and goes away under a mouse that stands still.
  stillMouse: () => {
    const [isCovered, cover] = useValue(true);
    window.cover = () => cover(() => true);
    return <div style={{ padding: "160px 24px", width: "480px" }}>
      <p id="tip"><I.Tooltip content="Words"><Button variant="secondary">Tip</Button></I.Tooltip></p>
      <p id="card"><I.HoverCard onArrive={tell("arrived")} title="Card" description="A line"><I.Link href="#name">Name</I.Link></I.HoverCard></p>
      <div id="part"><Rows label="Team" value="maya" onChange={nothing} items={[{ value: "maya", title: "Maya", avatar: { name: "Maya", preview: "About Maya" } }]} /></div>
      <div id="cover" style={{ position: "fixed", inset: 0, display: isCovered() ? "block" : "none" }} onClick={() => cover(() => false)} />
    </div>;
  },
  topLists: () => (
    <div id="lists" style={{ width: "320px" }}>
      <TopLists lists={[
        { label: "Gateway", items: [{ name: "Rate limited", value: "41%", href: "#limited", help: "Too many a minute." }, { name: "Timed out", value: "12%" }, { name: "Overloaded", value: "3%", help: "No room." }] },
        { label: "Customer", items: [{ name: "Bad request", value: "22%", href: "#bad" }] },
        { label: "Empty", items: [] },
        { label: "Other", items: [{ name: "Hung up", value: "3%" }] },
      ]} />
    </div>
  ),
  // A column that stands under the rest, and rows whose words are long and short.
  underTable: () => (
    <div style={{ padding: "24px" }}>
      <Table
        label="Benchmarks"
        columns={[{ name: "Measure" }, { name: "Against the bar", hideName: true, wide: true, under: true }, { name: "Repo", fold: true }, { name: "Team" }, { name: "Typical", align: "end", narrow: true }, { name: "Points", align: "end", narrow: true }]}
        rows={[
          { heading: "Output", trail: "A name and a trail, which take no column of their own" },
          ["Lines/week", "5% of the bar, said at a length that takes more than the one line a phone has", "one", "2.1K", "9K", "11 of 50"],
          { id: "commits", open: true, detail: "What is under a row is as wide as the table, and moves no column of it either.", cells: ["Commits/week", "2%", "one", "Backend and data", "35", "3 of 20"] },
          ["Score", "37%", "one", "37%", "70%", "37 of 100"],
          ["Hours", "", "one", "4", "28", "–"],
        ]}
        footer={["Total", "", "", "", "142", "–"]}
      />
    </div>
  ),
  // The same with a code too long for a phone beside a short one.
  underPress: () => <Table label="People" columns={[{ name: "Name", wide: true }, { name: "Role", fold: true }, { name: "Streak", narrow: true }, { name: "Access", under: true }]} rows={["Aman", "Andy"].map((name) => ({ id: name, cells: [name, "Engineering", "4", "Member"], onOpen: () => {} }))} />,
  underCodes: () => <Table label="Props" columns={[{ name: "Prop", nowrap: true }, { name: "What it does", under: true }, { name: "Default", narrow: true }]} rows={[[<I.Code>links, search, actions, nav, apps, secondary, language</I.Code>, "As on Page", "small in an app, else large"], [<I.Code>size</I.Code>, "Its height", "None"]]} />,
  // What folds under a person, a name with an owner and plain words: pictures, a badge, words.
  foldedTable: () => {
    const cells = (first) => [first, <I.Row gap={4}><I.Award name="First" art="crown" count={2} /><I.Award name="Second" art="rocket" count={1} /></I.Row>, <I.Badge tone="warning">Away</I.Badge>, "Engineering", "someone@example.com"];
    return (
      <div style={{ padding: "24px" }}>
        <Table label="People" columns={[{ name: "Name" }, ...["Awards", "Status", "Role", "Email"].map((name) => ({ name, fold: true }))]} rows={[
          { id: "a", href: "#a", cells: cells(<I.Avatar name="Ada" showName />) },
          cells(<I.Avatar name="Ada" showName />),
          cells(<Text as="span" size="heading">Ada</Text>),
          cells("Ada"),
        ]} />
      </div>
    );
  },
  // What a finger meets on a phone: long names that wrap, a box before a row's own link, small fields.
  phoneGaps: () => {
    const long = "llama-5-405b-instruct-turbo-long-context-preview";
    return (
      <div style={{ padding: "24px" }}>
        <Stack gap={24}>
          <Table
            label="Models"
            columns={[{ name: "Model" }, { name: "Spend", align: "end" }]}
            selection={{ selected: [], onChange: (ids) => tell("chose")(ids.join()) }}
            rows={[
              { id: "a", href: "#a", cells: [<I.Name wrap name={long} />, "$4"] },
              { id: "b", href: "#b", cells: [<I.Name wrap mark={<I.ProviderLogo name="anthropic" decorative />} name={long} />, "$4"] },
              { id: "c", detail: "More", cells: ["Short", "$4"] },
            ]}
          />
          <I.Properties items={[{ name: "Model", value: <I.Name wrap name={long + long} /> }, { name: "Next", value: "Here" }]} />
          <Field size="small" label="Name" name="name" />
          <Select size="small" label="Plan" name="plan" options={[{ value: "team", label: "Team" }]} />
          <Field size="small" type="date" label="Day" name="day" />
          <Field size="small" label="Find" hideLabel name="find" />
          <Table
            label="Plugins"
            columns={[{ name: "Plugin" }, { name: "Uses", fold: true }, { name: "On", narrow: true }]}
            rows={[
              ["Inbox", ""],
              ["Chat", "Inbox, artifacts"],
            ].map(([name, uses]) => [name, uses, <I.Switch label={`Turn on ${name}`} hideLabel name={name} />])}
          />
        </Stack>
      </div>
    );
  },
  // An app whose account does more than sign out.
  accountMenu: () => (
    <I.Page
      layout="app"
      name="App"
      brand={{ logo: <svg width="16" height="16" viewBox="0 0 16 16" />, href: "#home", label: "App" }}
      nav={{ current: "#home", groups: [{ name: "Work", items: [{ name: "Home", href: "#home", icon: <svg width="16" height="16" viewBox="0 0 16 16" /> }] }] }}
      account={{ name: "ada@example.com", items: [{ name: "Profile", href: "#profile", icon: <svg width="16" height="16" viewBox="0 0 16 16" /> }, { name: "Appearance", onSelect: nothing, icon: <svg width="16" height="16" viewBox="0 0 16 16" /> }] }}
    >
      <I.Text>Home</I.Text>
    </I.Page>
  ),
  // Hours and days counted in UTC, on a page counted in Los Angeles, then on none.
  chartZones: () => {
    const hours = ["12", "13", "14", "15"].map((h, i) => ({ at: `2026-12-12T${h}:00:00Z`, n: i + 1 }));
    const days = ["10", "11", "12", "13"].map((d, i) => ({ at: `2026-12-${d}`, n: i + 1 }));
    return (
      <div style={{ width: "480px" }}>
        <I.TimeZone name="America/Los_Angeles">
          <LineChart label="Given" data={hours} x="at" y="n" timeZone="UTC" onZoom={nothing} />
          <LineChart label="Around" data={hours} x="at" y="n" />
          <BarChart label="Other days" data={days} x="at" y="n" timeZone="UTC" />
          <BarChart label="Same days" data={days} x="at" y="n" />
        </I.TimeZone>
        <LineChart label="Lone days" data={days} x="at" y="n" timeZone="UTC" />
        <LineChart label="Reader" data={hours} x="at" y="n" />
      </div>
    );
  },
  datesInDialog: () => (
    <Dialog open onClose={nothing} title="Runs">
      <Table label="Runs" columns={[{ name: "Run" }, { name: "Started" }, ...["Spend", "Requests", "Errors", "Latency"].map((name) => ({ name, align: "end" }))]} rows={[["Transcription", <I.Time value="2025-10-22T13:00:00Z" format="moment" />, "$1,204.50", "48,210", "12", "412 ms"]]} />
    </Dialog>
  ),
  // A chat written in on a phone, with a thread over it.
  // A chat and the thread over it on a phone: one bar and one pair of edges.
  phoneBar: () => {
    const [open, setOpen] = useValue(false);
    const box = (label) => <I.PromptBox label={label} rows={1} variant="line" value="" onChange={nothing} />;
    window.openThread = () => setOpen(true);
    return (
      <Page brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#" layout="screen" header="side" phoneHeader="title" links={[{ name: "Inbox", href: "/inbox" }]}>
        <I.ChatWorkspace label="Messages" prompt={box("Message")}
          toolbar={<Heading size="display" title="#general" description="Everyone" actions={<Menu size="small" variant="plain" label="More" icon={<svg viewBox="0 0 16 16" />} items={[{ name: "Mute", onSelect: nothing }]} />} />}
          inspector={open() ? <I.Inspector title="Thread" tools={<Button size="small" variant="plain" label="Details" icon={<svg viewBox="0 0 16 16" />} onClick={nothing} />} onClose={() => setOpen(false)}>
            <I.InspectorSection name="Message">{box("Reply")}</I.InspectorSection>
          </I.Inspector> : undefined}>
          <Text>Words</Text>
        </I.ChatWorkspace>
      </Page>
    );
  },
  keyboard: () => {
    const [open, setOpen] = useValue(false);
    window.openThread = () => setOpen(true);
    const box = (label) => <I.PromptBox label={label} value="" onChange={nothing} onSubmit={nothing} leading={<Menu label="Add" icon={<svg viewBox="0 0 16 16" />} items={[{ name: "File", onSelect: tell("file") }, { name: "Link", onSelect: nothing }]} />} trailing={<Button label="Send" icon={<svg viewBox="0 0 16 16" />} onClick={() => tell("send")()} />} />;
    return (
      <Page layout="screen" header="side" home="#" brand={{ logo: "App", href: "#", label: "App" }} nav={{ current: "#a", groups: [{ name: "Work", items: [{ name: "A", href: "#a" }] }] }}
        panel={<I.SidePanel open={open()} onClose={() => setOpen(false)} title="Thread" foot={box("Reply")}><Text>First</Text></I.SidePanel>}>
        <I.ChatWorkspace label="Chat" toolbar={<Heading title="General" />} prompt={box("Message")}>
          <div style={{ height: "2000px" }}>Messages</div>
        </I.ChatWorkspace>
      </Page>
    );
  },
  // An app's screen: its first load comes at once, and what it waits for later fades in under the title.
  pageFades: () => {
    const [step, setStep] = useValue(0);
    window.next = () => setStep((n) => n + 1);
    return (
      <Page layout="screen" waiting={step() < 1} header="side" home="#" brand={{ logo: "App", href: "#", label: "App" }} nav={{ current: "#a", groups: [{ name: "Work", items: [{ name: "A", href: "#a" }] }] }}>
        <I.ChatWorkspace label="Inbox" toolbar={<Heading title="Inbox" />}>
          {step() > 1 ? <div id="late">Rows</div> : null}
        </I.ChatWorkspace>
      </Page>
    );
  },
  // A chat beside the page: it goes on while closed, follows what is new, and stands over a dialog that opened it.
  sidePanel: () => {
    const [open, setOpen] = useValue(false);
    const [width, setWidth] = useValue(undefined);
    const [lines, setLines] = useValue(40);
    const [isAsking, setIsAsking] = useValue(false);
    window.write = () => setLines((n) => n + 5);
    window.openAlone = () => setOpen(true);
    return (
      <Page
        layout="app"
        header="both"
        home="#"
        brand={{ logo: "App", href: "#", label: "App" }}
        nav={{ current: "#a", groups: [{ name: "Work", items: [{ name: "A", href: "#a" }] }] }}
        panel={
          <I.SidePanel
            open={open()}
            onClose={() => { tell("close")(); setOpen(false); }}
            title="Assistant"
            follow
            width={width()}
            onResize={(to) => { tell("width")(to ?? "own"); setWidth(() => to); }}
            actions={<Menu label="Recent" items={[{ name: "One", onSelect: tell("one") }]} />}
            foot={<I.PromptBox label="Message" value="" onChange={nothing} onSubmit={() => setLines((n) => n + 1)} />}
          >
            <Switch label="Kept" />
            <div id="lines" style={{ height: `${lines() * 24}px` }}>{lines()} lines</div>
          </I.SidePanel>
        }
      >
        <Button onClick={() => setOpen(true)}>Assistant</Button>
        <Button onClick={() => setIsAsking(true)}>Budget</Button>
        <Dialog open={isAsking()} onClose={() => setIsAsking(false)} title="Budget">
          <Button onClick={() => setOpen(true)}>Ask</Button>
        </Dialog>
      </Page>
    );
  },
  // A chart with its actions: a menu that waits, a dialog with its rows, a file, a place to link to.
  chartPanel: () => {
    const [state, setState] = useValue(undefined);
    window.fail = () => setState(() => ({ kind: "error", message: "It did not answer", retry: tell("retry") }));
    window.settle = () => setState(() => undefined);
    return (
      <I.Section wide name="Usage">
        <ChartPanel id="cost" name="Cost by route" help="Before credits." value={7140} previous={7000} format="money" data={panelRows} state={state()} chart={{ kind: "bar", x: "route", y: [{ key: "cost", name: "Cost" }, { key: "calls", name: "Calls" }] }} elsewhere={{ label: "Open in PostHog", href: "#there" }} onResetZoom={tell("reset")} />
      </I.Section>
    );
  },
  // As a page that is still on its way: the row is there before it is shown.
  tabLinks: () => (
    <div id="late" style={{ display: "none", width: "320px" }}>
      <I.TabLinks label="Metrics" current="Promotions" tabs={["Overview", "Usage", "Providers", "Website", "Promotions", "Product"].map((name) => ({ name, href: `#${name}` }))} />
    </div>
  ),
  // The same names, opened by a link and by a press: words alone, then a person.
  wrappedNames: () => (
    <div style={{ width: "360px" }}>
      {[(name) => name, (name) => <I.Avatar kind="user" name={name} showName />].map((draw, i) => {
        const cells = () => [draw("anthropic/claude-sonnet-5-6 with extended thinking for the Europe gateway, production traffic only"), "$640"];
        return <I.Table label={String(i)} columns={[{ name: "Model" }, { name: "Spend", align: "end" }]} rows={[{ id: "link", cells: cells(), href: "#a" }, { id: "press", cells: cells(), onOpen: tell("opened") }]} />;
      })}
    </div>
  ),
  sizedTable: () => <I.Table label="Keys" columns={[{ name: "Name" }, { name: "Team", sortable: true }, { name: "", narrow: true }]} rows={[{ id: "a", cells: ["Production", "Growth", ""] }]} selection={{ selected: [], onChange: nothing }} onSort={nothing} onResize={nothing} />,
  nestedTable: () => (
    <I.Table label="Keys" columns={[{ name: "Name" }]} rows={[false, true].map((header) => ({ id: String(header), cells: ["Production"], open: true, detail: <I.Table label="Models" header={header} columns={[{ name: "Model" }]} rows={[["gpt-5.5"]]} /> }))} />
  ),
  accordion() {
    const [count, setCount] = useValue(3);
    const [isOpen, set] = useValue(true);
    window.openSpend = () => set(true);
    return (
      <I.Accordion
        items={[
          { id: "errors", name: `Errors (${count()})`, content: "Failed today", onOpenChange: tell("errors"), end: <Button size="small" onClick={() => { tell("clear")(); setCount(0); }}>Clear</Button> },
          { id: "spend", name: "Spend", content: "By model", open: isOpen(), onOpenChange: (on) => { tell("spend")(on); set(on); }, end: "$1.2K" },
          { name: "Kept", content: "The page says no", open: false, onOpenChange: tell("kept") },
          { name: "Alerts", content: "Who hears", disabled: true },
          { name: "Notes", content: "What to know", defaultOpen: true, onOpenChange: tell("notes") },
        ]}
      />
    );
  },
  stepper() {
    const [seats, set] = useValue(7);
    return <Stepper label="Seats" min={1} step={5} value={seats()} onChange={(n) => { tell("seats")(n); set(n); }} />;
  },
  refusedDialog() {
    const [isOpen, set] = useValue(false);
    return <><Open onClick={() => set(true)} /><Dialog title="Edit key" open={isOpen()} onClose={() => tell("asked")()} actions={<Button variant="primary">Save</Button>}><Text>Words not saved</Text></Dialog></>;
  },
  dialogInForm() {
    const [isOpen, set] = useValue(false);
    return (
      <form onSubmit={(e) => { e.preventDefault(); tell("page form")(); }}>
        <Field label="Name" name="name" />
        <Open onClick={() => set(true)} />
        <Dialog kind="form" title="Add key" open={isOpen()} onClose={() => set(false)} submitLabel="Add" onSubmit={() => { tell("dialog form")(); }}><Field label="Key" name="key" /></Dialog>
      </form>
    );
  },
  dialogError() {
    const [isOpen, set] = useValue(false);
    const [team, setTeam] = useValue("one");
    return <><Open onClick={() => set(true)} /><Dialog kind="form" title="New key" open={isOpen()} onClose={() => set(false)} submitLabel="Create" onSubmit={() => { throw new FieldError({ team: "This team is full." }); }}><Picker variant="field" kind="one" label="Team" name="team" options={three} value={team()} onChange={setTeam} /></Dialog></>;
  },
  dialogInRow() {
    const [isOpen, set] = useValue(false);
    return <Table label="Keys" columns={[{ name: "Name" }, { name: "" }]} rows={[{ id: "a", onOpen: () => tell("row")(), cells: ["Production", <span><Open onClick={() => set(true)} /><Dialog title="Delete key" open={isOpen()} onClose={() => set(false)} actions={<Button variant="primary">Delete</Button>}><Text>Requests with it stop.</Text></Dialog></span>] }]} />;
  },
  refusedControls: () => <Stack><Switch label="Live" checked={false} onChange={nothing} /><Checkbox label="Invoices" name="c" checked={false} onChange={nothing} /><RadioGroup label="Plan" name="r" options={three} value="two" onChange={nothing} /><Select label="Team" name="s" options={three} value="two" onChange={nothing} /><Slider label="Zoom" min={0} max={5} value={2} onChange={nothing} /></Stack>,
  // Twice as wide as it is high, so at first it can only go sideways.
  pictureCrop: () => <PictureCrop label="Picture" src={`data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"><rect width="400" height="200" fill="gray"/></svg>')}`} onChange={(square) => { window.square = [square.x, square.y, square.side].map(Math.round).join(); }} />,
  ownControls: () => <Stack><Switch label="Live" onChange={nothing} /><Slider label="Zoom" min={0} max={5} defaultValue={2} /><Segmented label="Mode" options={three} /><Stepper label="Seats" defaultValue={3} /></Stack>,
  unlistedSelect: () => <form><Select label="Model" name="model" options={three} value="retired" onChange={nothing} /></form>,
  resetForm: () => <form><Field label="Expires" name="day" type="date" /><OneTimeCode label="Code" name="code" /><Button type="reset" variant="secondary">Reset</Button></form>,
  popoverInPopover: () => <Popover label="Outer"><Stack><Text>Outside</Text><Popover label="Inner"><Field label="In" name="in" /></Popover></Stack></Popover>,
  pickerInDialog: () => <Dialog title="Filter" open onClose={() => tell("dialog")()} actions={<Button variant="primary">Done</Button>}><Picker kind="one" label="Team" options={three} value="one" onChange={nothing} /></Dialog>,
  times() {
    asSafari();
    const [zone, set] = useValue("UTC");
    window.setZone = set;
    return (
      <I.TimeZone name={zone()}>
        <p><I.Time value="2020-11-03T18:56:00Z" until="2020-11-03T19:12:00Z" format="moment" /></p>
        <p><I.Time value="2020-11-03" format="day" /></p>
        <p><I.Time value={Date.now() - 117_000} /></p>
        <p><I.Time value={null} empty="Never" /></p>
      </I.TimeZone>
    );
  },
  amounts: () => <p>{[[4204.5, "money"], [4, "money"], [932.71, "money"], [4000, "count"], [0.12, "percent"], [48_213, "count", "requests"], [840, "count"], [3.2e12, "count"], [0.00042, "percent"], [-0.0031, "money"], [18_330, { money: "EUR" }], [null, "count"]].map(([value, format, unit]) => <span><I.Amount value={value} format={format} unit={unit} />; </span>)}</p>,
  names: () => {
    const long = "Customer support assistant for the European region";
    const mark = () => <I.ProviderLogo name="openai" decorative />;
    return (
      <div style={{ width: "200px" }}>
        <p>Plain words</p>
        <p>On <I.Name name="Atlas" mark={mark()} href="#atlas" /></p>
        <p><I.Name name={long} mark={mark()} href="#long" /></p>
        <p><I.Name name="Claude Opus 5.5" code="claude-opus-5-5" state={{ tone: "error", label: "Blocked" }} /></p>
        <p><I.Name name="Claude Opus 5.5" code="claude-opus-5-5" match="opus-5" /></p>
        <p><I.HoverCard onArrive={tell("arrived")} preview={<Summary name={long} href="#card" state={{ tone: "error", label: "Blocked" }} />}><I.Name name={long} href="#in-card" state={{ tone: "error", label: "Blocked" }} /></I.HoverCard></p>
        <I.Table label="Names" columns={[{ name: "Name" }, { name: "Cost" }]} rows={[[<I.Name name={long} mark={mark()} />, "$640"]]} />
      </div>
    );
  },
  // Everything takes more than one row, and each thing on it keeps its own press.
  wrapped: () => (
    <div style={{ width: "150px", display: "grid", gap: "40px", padding: "40px" }}>
      <I.LinkRow label="Pages" current="#one" items={["One", "Two", "Three", "Four", "Five", "Six"].map((name) => ({ name, href: `#${name}` }))} />
      <I.Breadcrumb items={["Projects", "Atlas", "Settings", "Members", "Roles"].map((name) => ({ name, href: `#${name}` }))} />
      <Segmented label="Range" value="one" onChange={nothing} options={three} />
      <Text>Give <I.Code copy="one">one</I.Code>, <I.Code copy="two">two</I.Code>, <I.Code copy="three">three</I.Code>, <I.Code copy="four">four</I.Code> or <I.Code copy="five">five</I.Code>.</Text>
      <Summary name="Atlas" links={["Overview", "Usage", "Models", "Routes", "Limits", "Finance", "Risk"].map((label) => ({ label, href: `#${label}` }))} />
    </div>
  ),
  // A table that brings its own toolbar, one with an action, and parts in parts.
  wideSections: () => {
    const Tool = () => <I.Toolbar><Field label="Search" hideLabel name="q" type="search" value="" onChange={nothing} /></I.Toolbar>;
    const Rows = () => <Table label="Rows" columns={[{ name: "Name" }]} rows={[["One"]]} />;
    return (
      <Page layout="app" brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#">
        <Heading title="Usage" />
        <I.Section wide name="Routes" count={1204}><div><Stack><Tool /><Rows /></Stack></div></I.Section>
        <I.Section wide name="Keys" count="50+" action={<Button size="small" variant="secondary">New key</Button>}>
          <Tool />
          <Heading title="By owner" />
          <Heading title="By team" size="title" />
          <I.Section wide name="Old keys"><Heading title="Unused" /></I.Section>
        </I.Section>
      </Page>
    );
  },
  figures: () => (
    <div style={{ width: "304px" }}>
      <Summary
        name="Customer support assistant for the European region" code="customer-support-eu" line="Team plan" state={{ tone: "error", label: "Payment failed" }}
        figures={[{ label: "Balance", value: 4, format: "money" }, { label: "Ledger est. margin", help: "Before fees.", value: 0.12, format: "percent" }, { label: "Spend over 30 days", value: 932.71, format: "money", note: "in 2.1K" }]}
      />
    </div>
  ),
  summaries() {
    const [state, set] = useValue("loading");
    window.setState = set;
    const read = (value) => (state() === "loading" ? undefined : value);
    return (
      <Summary
        name="Atlas" href="#atlas" line={read("Team plan")} loading={state() === "loading"} error={state() === "failed" ? "Timed out." : undefined}
        figures={[{ label: "Balance", value: read(-182.4), format: "money", tone: "error", note: "3 days" }, { label: "Spend", value: read(3820), format: "money", previous: 3210 }]}
        trend={{ label: "Spend", values: read([1, 3, 2]) }}
        facts={[{ name: "Owner", value: read("Maya Patel") }]}
        list={{ label: "Top models", format: "money", items: read([{ name: "One", value: 2410 }, { name: "Two", value: 980 }, { name: "Three", value: 430 }]) }}
        links={[{ label: "Usage", href: "#usage" }]}
      />
    );
  },
  refresh() {
    const [state, set] = useValue("fresh");
    window.setState = set;
    const run = () => ({ state: state(), since: state() === "running" ? Date.now() - 5000 : undefined });
    return <Stack>{[undefined, "Sync from OpenRouter"].map((label) => <div><I.Refresh source="Stripe" label={label} updated={Date.now() - 3.5 * 3_600_000} onRefresh={tell("read")} {...run()} /></div>)}</Stack>;
  },
  pendingButton() {
    const [isPending, set] = useValue(false);
    return <Button variant="primary" pending={isPending()} onClick={() => { tell("saved")(); set(true); }}>Save</Button>;
  },
  openedByKeys: () => <Stack><Field label="Starts" name="day" type="date" required /><Menu label="Export" items={[{ name: "As CSV", onSelect: nothing }]} /><Picker kind="range" label="Period" presets={three} latest="2026-12-22" value={{ preset: "one" }} onChange={nothing} /></Stack>,
  describedConfirm: () => <Dialog kind="confirm" title="Delete key" consequence="Requests with it stop." confirmLabel="Delete" open onClose={nothing} onConfirm={nothing} />,
  reactions: () => {
    const [mine, setMine] = useValue(["b"]);
    const quick = [{ emoji: "a", name: "Ant" }, { emoji: "b", name: "Bee" }];
    return <Menu label="Actions" items={[{ name: "Reply", onSelect: tell("reply") }, { name: "Copy", onSelect: tell("copy") }]}
      reactions={{ quick, groups: [{ label: "All", icon: "a", items: [...quick, { emoji: "c", name: "Cat" }] }], selected: mine(), onChange: (emoji, on) => { tell(emoji)(on); setMine((now) => on ? [...now, emoji] : now.filter((e) => e !== emoji)); } }} />;
  },
  whoReacted: () => {
    const [shown, setShown] = useValue("Ant"), [open, setOpen] = useValue(false);
    const people = { Ant: ["Ada", "Bo", "Cy", "Di"], Bee: ["Ada"] };
    const show = (name) => () => { tell("show")(name); setShown(name); setOpen(true); };
    const list = (names) => <I.InspectorSection><I.List variant="plain" items={names.map((name) => <I.Avatar key={name} name={name} size="small" showName />)} /></I.InspectorSection>;
    return <>
      <I.MessageRun role="user" author="Ada">
        <I.MessageRunItem floatingActions actions={<Menu longPress label="Actions" icon={<svg viewBox="0 0 16 16" />} items={[{ name: "Copy", onSelect: tell("copy") }]} />}
          reactions={<>
            <I.MessageReaction emoji="a" name="Ant" users={people.Ant} pressed={false} onChange={tell("ant")} onShowPeople={show("Ant")} />
            <I.MessageReaction emoji="b" name="Bee" users={people.Bee} pressed={false} disabled onChange={tell("bee")} onShowPeople={show("Bee")} />
          </>}>Words</I.MessageRunItem>
      </I.MessageRun>
      <I.Inspector open={open()} foot title="Reactions" onClose={() => setOpen(false)} views={{ label: "Reactions", value: shown(), onChange: setShown, tabs: [
        { name: "All", count: 4, content: list(people.Ant) }, { name: "Ant", icon: "a", count: 4, content: list(people.Ant) }, { name: "Bee", icon: "b", count: 1, content: list(people.Bee) }] }} />
    </>;
  },
  emptyMenu: () => <Menu label="Actions" items={[]} />,
  fingerInList: () => <div style={{ height: "3000px" }}><Picker kind="one" label="Person" hideLabel options={Array.from({ length: 20 }, (_, i) => ({ value: String(i), label: `Person ${i}` }))} value="0" onChange={tell("picked")} /></div>,
  composing: () => <Stack><Picker kind="one" label="City" searchFor="Name" options={["Kyoto", "Osaka", "Nara", "Kobe", "Nagoya", "Sapporo", "Sendai", "Fukuoka", "Naha", "Otsu"].map((label) => ({ value: label, label }))} value="Kyoto" onChange={tell("picked")} /></Stack>,
  polledTabs() {
    const count = usePolled();
    return <Tabs label="Key" variant="line" tabs={[{ name: "Notes", content: once(() => <Field label="Note" name="note" />) }, { name: "Usage", count: count(), content: "" }]} />;
  },
  polledTable() {
    const count = usePolled();
    return <Table label="Keys" columns={[{ name: "Name" }, { name: "Requests" }]} rows={[0, 1].map((i) => ({ id: `r${i}`, detail: once(() => <Field label="Note" name={`n${i}`} />), cells: [`Row ${i}`, String(count())] }))} />;
  },
  polledForm() {
    const count = usePolled();
    return <form><RadioGroup label="Plan" name="plan" options={three.map((o) => ({ ...o, label: `${o.label} ${count()}` }))} /><Select label="Team" name="team" options={three.map((o) => ({ ...o, label: `${o.label} ${count()}` }))} /></form>;
  },
  polledRows() {
    const count = usePolled();
    return <Rows label="Threads" items={[0, 1, 2].map((i) => ({ id: `r${i}`, title: `Row ${i}`, trail: count(), onOpen: nothing }))} />;
  },
  // How things stand, before their names: long and short tags, a row with none, a second line, an end.
  rowStatus: () => (
    <div style={{ padding: "24px" }}>
      <Rows compact label="Sessions" items={[
        { id: "a", status: { tone: "warning", label: "Needs attention" }, title: "Stopped by hand", description: "notes on the workstation", trail: "5 h ago", onOpen: nothing },
        { id: "b", status: { tone: "neutral", label: "Idle" }, title: "Compare", trail: "5 h ago", onOpen: nothing },
        { id: "c", title: "A name long enough to be cut on a phone and to leave no room for more", trail: "5 h ago", onOpen: nothing },
      ]} />
      <Rows label="Boxes" value="x" onChange={nothing} items={[{ value: "x", brand: "x", status: { tone: "success", label: "Online" }, title: "workstation" }, { value: "y", status: { tone: "error", label: "Offline" }, title: "laptop" }]} />
      <Rows compact label="Marks" items={[
        { id: "a", status: { mark: "circle-half", tone: "warning", label: "Needs attention" }, title: "Stopped by hand", description: "notes on the workstation", trail: "5 h ago", onOpen: nothing },
        { id: "b", status: { mark: "circle-loading", tone: "neutral", label: "Working" }, title: "Run the tests", trail: "now", onOpen: nothing },
        { id: "c", title: "No state", trail: "1 h ago", onOpen: nothing },
      ]} />
    </div>
  ),
  toolHeights: () => (
    <Page header="side" layout="app" home="/" brand={{ logo: <svg viewBox="0 0 120 20"><path d="M0 0H120V20H0Z" /></svg>, href: "/", label: "Mark" }}>
      <Heading size="display" title="Chats" tools={<div>
        <Segmented label="Status" value="all" onChange={nothing} options={[{ value: "all", label: "All" }, { value: "mine", label: "Mine" }]} />
        <Picker kind="one" label="Seen by" hideLabel value="all" onChange={nothing} options={[{ value: "all", label: "Everyone" }]} />
        <Field size="small" label="Search" hideLabel type="search" name="q" />
        <Select size="small" label="Box" hideLabel name="box" options={[{ value: "a", label: "A" }]} />
        <Button size="small" onClick={nothing}>Clear</Button>
      </div>} />
    </Page>
  ),
  sidebarMark: () => (
    <Page header="side" layout="app" home="/" brand={{ logo: <svg viewBox="0 0 120 20"><path d="M0 0H27V20H0Z" /><path d="M40 0H120V20H40Z" /></svg>, href: "/", label: "Mark", mark: { width: 27 / 20, name: 40 / 20 } }} links={[{ name: "Inbox", href: "/inbox", icon: <svg viewBox="0 0 16 16"><path d="M0 0H16V16H0Z" /></svg> }]}>
      <Text>Page</Text>
    </Page>
  ),
  panelTabs: () => (
    <div style={{ width: "340px", height: "400px" }}>
      <I.Inspector title="Session" onClose={nothing}>
        <Tabs label="Session" variant="line" tabs={[{ name: "Details", content: <I.InspectorSection name="Access"><Text>alice</Text></I.InspectorSection> }, { name: "Activity", content: <I.InspectorSection><Text>Renamed</Text></I.InspectorSection> }]} />
      </I.Inspector>
    </div>
  ),
  panelViews() {
    const [view, set] = useValue("Details");
    return (
      <div style={{ width: "340px", height: "400px" }}>
        <I.Inspector title="Beside the chat" onClose={() => (window.told = "closed")} views={{ label: "Chat", value: view(), onChange: set, tabs: [
          { name: "Details", content: <I.InspectorSection name="Access"><Text>alice</Text></I.InspectorSection> },
          { name: "Threads", content: <div id="fill" style={{ height: "100%" }}>Reply</div> },
          ...["Pinned", "Saved", "Search", "Activity"].map((name) => ({ name, content: <Text>{name}</Text> })),
        ] }} />
      </div>
    );
  },
  rowNumbers: () => <Rows label="Creators" value="a" onChange={nothing} items={[{ value: "a", title: "Mara", trail: 1204 }, { value: "b", title: "Li", trail: 7 }]} />,
  movedNav() {
    const [at, set] = useValue("/a");
    window.go = set;
    return <Nav current={at()} groups={[{ name: "Docs", items: [{ name: "A", href: "/a" }, { name: "Deep", items: [{ name: "One", href: "/deep/one" }] }] }]} />;
  },
  twiceNamed: () => <Command placeholder="Search" open onOpenChange={nothing} items={[{ group: "Pages", title: "Usage", href: "/usage" }, { group: "Pages", title: "Usage by key", href: "/usage/key" }]} sources={[{ name: "Pages", load: async () => [{ group: "Pages", title: "Usage", href: "/usage" }] }]} />,
  anchors: () => <Steps items={["安装", "Install", "Install"].map((title) => ({ title, content: "" }))} />,
  numbers: () => <Stack><Stat label="a" value={999_950} /><Stat label="b" value={119_700} format="duration" /><Stat label="c" value={999.6} format="duration" /><LineChart label="Few" data={[{ at: 1, v: 0 }, { at: 2, v: 1 }]} x="at" y={[{ key: "v", name: "Few" }]} /></Stack>,
  gaps: () => <Sparkline label="Gaps" values={[4, null, 9, null, 6, 7]} />,
  long: () => <LineChart label="Long" data={Array.from({ length: 150_000 }, (_, at) => ({ at, v: at % 100 }))} x="at" y={[{ key: "v", name: "Long" }]} />,
  nothing: () => <div><Tabs label="T" variant="line" tabs={[]} /><I.Accordion items={[]} /><Rows items={[]} /><I.CodeGroup label="C" items={[]} /><Segmented label="S" options={[]} value="" onChange={nothing} /></div>,
  heldRows() {
    const [isTall, set] = useValue(false);
    window.grow = set;
    const Controls = () => <I.StickyRow><I.Toolbar><Field label="Search" hideLabel name="q" type="search" /></I.Toolbar></I.StickyRow>;
    return (
      <I.Page layout="app" header="side" home="/" brand={{ logo: <Text as="span" size="heading">Acme</Text>, href: "/", label: "Acme" }} nav={{ current: "/a", groups: [{ name: "App", items: [{ name: "A", href: "/a" }] }] }}>
        <div id="work">
          <header id="bar" style={{ position: "sticky", top: "var(--interspan-size-header)", height: "50px", "z-index": 20, zIndex: 20 }}>Projects</header>
          <I.StickyRow><I.TabLinks label="Project" current="Usage" tabs={[{ name: "Usage", href: "#usage" }, { name: "Logs", href: "#logs" }]} /></I.StickyRow>
          <section><Controls /><div style={{ height: "1000px" }} /></section>
          <section><I.StickyRow><div style={{ height: isTall() ? "260px" : "32px" }}>Scope</div></I.StickyRow><div style={{ height: "2000px" }} /></section>
          <div style={{ overflow: "auto" }}><Controls /></div>
        </div>
      </I.Page>
    );
  },
  heldTitle() {
    return (
      <I.Page layout="app" header="side" home="/" brand={{ logo: <Text as="span" size="heading">Acme</Text>, href: "/", label: "Acme" }} nav={{ current: "/a", groups: [{ name: "App", items: [{ name: "A", href: "/a" }] }] }}>
        <I.Heading title="Admin" />
        <I.Section wide name="People"><div style={{ height: "600px" }} /></I.Section>
        <I.Section wide name="Rules" action={<Button size="small">Add rule</Button>}><div style={{ height: "2000px" }} /></I.Section>
      </I.Page>
    );
  },
  fittedSwitch() {
    const [view, set] = useValue("one");
    const Switch3 = () => <Segmented label="View" options={[{ value: "one", label: "Requests" }, { value: "two", label: "All" }, { value: "three", label: "Tokens" }]} value={view()} onChange={set} />;
    return <Stack><I.Heading title="Usage" actions={<I.ControlColumn><Switch3 /></I.ControlColumn>} /><I.Toolbar end={<Switch3 />}><Switch3 /></I.Toolbar></Stack>;
  },
  sheetBeside() {
    const [at, set] = useValue(-1);
    const names = ["One", "Two", "Three"];
    return (
      <Page brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#" layout="app" header="both" nav={{ groups: [{ name: "Work", items: [{ name: "Logs", href: "/logs" }] }], current: "/logs" }}>
        <div style={{ display: "flex", "justify-content": "flex-end", justifyContent: "flex-end" }}><Button>Export</Button></div>
        <Table
          label="Logs"
          columns={[{ name: "Name" }, { name: "Note" }, { name: "Rate", fold: "hidden" }]}
          rows={names.map((name, i) => ({ id: name, cells: [name, `note ${name}`, "$0.34"], current: i === at(), onOpen: () => set(i) }))}
        />
        <I.Inspector open={at() >= 0} beside title={names[at()] ?? ""} onClose={() => set(-1)} onPrevious={at() > 0 ? () => set(at() - 1) : undefined} onNext={at() >= 0 && at() < 2 ? () => set(at() + 1) : undefined}>
          <I.InspectorSection><Text>Facts</Text></I.InspectorSection>
        </I.Inspector>
      </Page>
    );
  },
  // More facts than a panel with tabs is tall, and a tab whose facts fit.
  // Messages in a panel whose margin is narrower than the page's, with a table wider than a phone.
  panelMessages: () => (
    <div id="log" style={{ padding: "16px", overflowY: "auto", height: "600px" }}>
      {["bubble", "plain"].map((variant) => (
        <I.MessageRun role="user" author="Mara" variant={variant} actions={<I.Menu label="Actions" longPress items={[{ name: "Reply", onSelect: nothing }]} />}>
          <I.Table label="Wide" columns={Array.from({ length: 9 }, (_, at) => `Column ${at}`)} rows={[Array.from({ length: 9 }, (_, at) => `some value ${at}`)]} />
        </I.MessageRun>
      ))}
    </div>
  ),
  panelViews() {
    const [view, set] = useValue("Details");
    const facts = (count) => Array.from({ length: count }, (_, i) => <I.InspectorSection name={`Part ${i + 1}`}><Button size="small" onClick={nothing}>{`Change ${i + 1}`}</Button></I.InspectorSection>);
    return (
      <div style={{ height: "400px", width: "384px" }}>
        <I.Inspector title="Chat" onClose={nothing} views={{ label: "Chat", value: view(), onChange: set, tabs: [{ name: "Details", content: <>{facts(8)}</> }, { name: "Pinned", content: <>{facts(1)}</> }] }} />
      </div>
    );
  },
  longId() {
    const id = "org_9f2c4e7a1b3d5f60718293a4b5c6d7e8f9012a3b4c5d6e7f_production";
    return <div style={{ width: "320px" }}><Stack><Checkbox label={id} name="c" /><Stat label={id} value={1} /><Stepper label={id} value={1} onChange={nothing} /><I.Message role="user" author={id}><Text>Hi</Text></I.Message></Stack></div>;
  },
  // Rows with actions of their own, as an inbox, in both directions of reading.
  rowActions: () => {
    const items = ["One", "Two", "Three"].map((title) => ({ id: title, title, topic: "Topic", description: "First words", trail: "9:02 AM", onOpen: () => tell("open")(title), actions: ["Archive", "Star"].map((label) => ({ label, icon: <svg />, onSelect: () => tell(label)(title) })) }));
    return <div style={{ padding: "24px" }}><Rows across label="Mail" items={items} /><div dir="rtl"><Rows across label="Mail, right to left" items={items} /></div></div>;
  },
  /** Lists of people, icons, brands and all of them, one under another, and one whose ends go under its words. */
  stackedLists: () => {
    // Drawn anew for each row: in Solid one drawing can stand in one place only.
    const mark = (kind) => (kind === "icon" ? <svg /> : kind === "brand" ? "youtube" : { name: "Ada" });
    const list = (kinds, more) => <Rows label={kinds.join()} items={kinds.map((kind) => ({ id: kind, title: kind, description: "Detail", [kind]: mark(kind), onOpen: nothing, ...more }))} />;
    return (
      <div style={{ padding: "24px", width: "320px" }}>
        {list(["avatar"])}
        {list(["icon"])}
        {list(["brand"])}
        {list(["avatar", "icon", "brand"])}
        {list(["status"], { status: { mark: "circle-half", tone: "attention", label: "Waiting on you" } })}
        {list(["avatar", "icon", "brand"], { description: "Words as long as the row is wide, or nearly", trail: "7 nights" })}
      </div>
    );
  },
  /** Limits whose names are of every length, in a row too narrow for them, and a row without one. */
  stackedLimits: () => (
    <div style={{ padding: "24px", width: "240px" }}>
      <Rows
        label="Accounts"
        items={["Weekly", "Claude and GPT, weekly", undefined, "5-hour"].map((label, i) => ({ id: String(i), title: "An account's name", status: { label: i === 2 ? "Needs sign-in" : "Ready", tone: "neutral" }, icon: <svg />, onOpen: nothing, ...(label && { meter: { label, value: 0.4 } }) }))}
      />
    </div>
  ),
  // A calendar that scrolls on without an end, with the title and Today of its page.
  endlessCalendar() {
    const [at, setAt] = useValue({ month: "2027-01", returns: 0 });
    const [isYear, setYear] = useValue(false);
    const see = (month) => (tell("see")(month), setAt((was) => ({ ...was, month })));
    const events = [{ id: "trip", title: "Trip", first: "2027-01-28", last: "2027-02-03", drag: "ends" }, { id: "demo", title: "Demo", first: "2027-02-17", last: "2027-02-17", tone: "success", drag: "day" }];
    window.calendar = { year: setYear, today: () => setAt((was) => ({ month: "2027-01", returns: was.returns + 1 })) };
    const title = () => (isYear() ? at().month.slice(0, 4) : at().month);
    return (
      <Page brand={{ logo: "A", label: "Acme", href: "#" }} name="Acme" home="#" layout="app" header="side" phoneHeader="title" nav={{ groups: [{ name: "Work", items: [{ name: "Calendar", href: "/calendar" }] }], current: "/calendar" }}>
        <I.AppFrame fit="window" label="Calendar" toolbar={<Heading size="title" as="h1" title={title()} />} status={<Row><Button onClick={() => window.calendar.today()}>Today</Button></Row>}>
          {isYear()
            ? <I.YearCalendar label="Calendar" year={title()} returns={at().returns} today="2027-01-02" events={events} onOpen={(month) => (setAt((was) => ({ ...was, month })), setYear(false))} onYear={(year) => see(year + at().month.slice(4))} />
            : <I.MonthCalendar label="Calendar" month={at().month} returns={at().returns} today="2027-01-02" events={events} onOpen={tell("open")} onDay={tell("day")} onAdd={(first, last) => tell("add")(`${first} ${last}`)} onMove={(id, first, last) => tell("move")(`${id} ${first} ${last}`)} onMonth={see} />}
        </I.AppFrame>
      </Page>
    );
  },
  // Its styles read what the page is off attributes the components set, so each must be there in both.
  told: () => (
    <Page
      brand={{ logo: "A", label: "Acme", href: "#" }}
      name="Acme"
      home="#"
      layout="app"
      header="both"
      nav={{ groups: [{ name: "Work", items: [{ name: "Projects", icon: <svg />, items: [{ name: "One", href: "/one" }] }, { name: "Usage", href: "/usage" }] }], current: "/one" }}
    >
      <Heading size="display" title="Usage" tools={<Picker kind="one" label="Days" hideLabel options={three} value="one" onChange={nothing} />} />
      <Table
        label="Keys"
        columns={["Name", "Team", "Region", "Model", "Owner", "State", "Notes"].map((name, j) => ({ name, fold: j > 3 }))}
        rows={[["a", "b", "c", "d", "e", "f", "g"]]}
      />
    </Page>
  ),
};

let leave;
window.show = (name) => {
  leave?.();
  window.told.length = 0;
  leave = mount(scenes[name], document.querySelector("#root"));
};
