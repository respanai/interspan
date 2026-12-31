minor

What each color is, over the plot

- BarChart, LineChart, AreaChart and ChartPanel: series are named in a row over the plot, each after a square of its color. They stood beside the plot and took their width from it, so a chart grew and shrank with its longest name. A mark is still named at its end.
- A series that is hidden keeps its place among the names, with an empty square. It moved to the foot of them.
- A series with `tone: "neutral"` beside others is the gray of the rest. It had almost no color, so "Others" was not to be seen on a dark page.
- BarChart: bars under 3 px wide close up into one shape. On a phone, 12 weeks of stacked days read as dashes.
- Picker: `steady` makes the closed picker as wide as its longest choice, so nothing beside it moves when another is picked.
- Picker: the row that picks none, "All people", is set apart from the options by a line, and leaves no room for a mark it doesn't have. With `kind="many"`, one that is picked shows its mark on the closed picker.
- Heading: on a phone, words in `badges` stand on the title's middle. They stood at the top of its line.
- The same in `@interspan/solid`.
