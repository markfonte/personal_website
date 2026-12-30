import { createTheme } from "@mui/material/styles";
import "@fontsource/jost/300.css";
import "@fontsource/jost/400.css";
import "@fontsource/jost/400-italic.css";
import "@fontsource/jost/500.css";

// Rose, for Ellie Rose, with a matching evening version for dark mode.
const palettes = {
  light: {
    background: "#FBF5F4",
    paper: "#FFFCFB",
    text: "#3F282D",
    textSecondary: "#6B4E54",
    accent: "#B0354F",
    gold: "#8C6212",
    goldTint: "#FAEFDC",
    contrastText: "#FFFFFF",
    border: "#F1D3D9",
  },
  dark: {
    background: "#1F1316",
    paper: "#2A1B1F",
    text: "#F7E8EA",
    textSecondary: "#D2B5BB",
    accent: "#F09AAB",
    gold: "#E6C27A",
    goldTint: "#423027",
    contrastText: "#1F1316",
    border: "#5E3A42",
  },
};

const spacedCapitals = { textTransform: "uppercase", letterSpacing: "0.12em" };

function buildTheme(mode) {
  const colors = palettes[mode];
  const accent = { main: colors.accent, contrastText: colors.contrastText };
  return createTheme({
    palette: {
      mode,
      primary: accent,
      secondary: accent,
      gold: { main: colors.gold, tint: colors.goldTint },
      divider: colors.border,
      text: { primary: colors.text, secondary: colors.textSecondary },
      background: { default: colors.background, paper: colors.paper },
    },
    motion: { reducedMotion: "system" },
    typography: {
      fontFamily: '"Jost", "Helvetica Neue", Arial, sans-serif',
      fontSize: 16,
      h3: { fontWeight: 300 },
      h4: { fontWeight: 300 },
      h5: { ...spacedCapitals, fontWeight: 400, fontSize: "1.35rem" },
      h6: { fontWeight: 500, fontSize: "1.15rem" },
      button: { textTransform: "none", fontWeight: 500, letterSpacing: "0.03em" },
    },
    components: {
      MuiCard: {
        styleOverrides: {
          root: {
            boxShadow: "none",
            // Dark mode would otherwise lighten raised cards to grey.
            backgroundImage: "none",
            border: `1px solid ${colors.border}`,
            borderRadius: 6,
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { borderRadius: 999, paddingLeft: 20, paddingRight: 20 } },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          // Jost's bullet is tiny, so hidden passwords use another font.
          input: { "&[type=password]": { fontFamily: '"Helvetica Neue", Arial, sans-serif' } },
        },
      },
      MuiTab: {
        styleOverrides: { root: { ...spacedCapitals, fontSize: "0.85rem", fontWeight: 500 } },
      },
    },
  });
}

export const weddingThemes = { light: buildTheme("light"), dark: buildTheme("dark") };
