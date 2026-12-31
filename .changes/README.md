# Changes

What a pull request brings to the packages goes here, in a file of its own with any name: `.changes/month-calendar.md`. Don't touch the version or `CHANGELOG.md`. Once merged, the release workflow gives everything waiting here the next version and moves the notes to the changelog.

```md
minor

A month as a page

- MonthCalendar: a month with everything on it written out.
- The same in `@interspan/solid`.
```

- The first line is `minor` for something new or a break, `patch` for a fix.
- A title is optional: what a person can now do, in a few words.
- Each note is one line that starts with `- `.
- A pull request that changes nothing in the packages needs no file.
