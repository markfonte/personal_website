// For dark one-color logos, which would be hard to see in dark mode.
export default function whiteInDarkMode(theme) {
  return theme.applyStyles('dark', { filter: 'brightness(0) invert(1)' });
}
