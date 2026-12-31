minor

Themes

- ThemePicker: the whole site in one of four themes, cat, ribbon, critters or otter, each with its own colors in light and in dark. The choice is remembered, and modeScript applies it before the first paint. `useTheme` reads it and `chooseTheme` sets it.
- Page `scene` draws the theme's pixel scene along the foot of the page, behind the work.
- The same in `@interspan/solid`, where `createTheme` reads the theme.
- Colors mix in OKLab, so a tint of orange or red keeps its hue on a page of any color.
