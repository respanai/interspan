patch

An hour heat map as wide as the charts beside it

- Heatmap: with `by="hour"` the cells fill the width of its column. They stop growing in height at 24, so a wide page makes them wider, not taller. Before, the whole chart stopped at 576 px.
- The same in `@interspan/solid`.
