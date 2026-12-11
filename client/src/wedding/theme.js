import { createTheme } from "@mui/material/styles";
import { keyframes } from "@emotion/react";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/eb-garamond/400.css";
import "@fontsource/eb-garamond/400-italic.css";
import "@fontsource/eb-garamond/500.css";

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: none; }
`;

// Blush & champagne, with a matching evening version for dark mode.
const palettes = {
  light: {
    background: "#FBF6F1",
    paper: "#FFFCF9",
    text: "#4A3535",
    textSecondary: "#6E5555",
    accent: "#9C5B5F",
    contrastText: "#FFFFFF",
    border: "#EFD3CF",
  },
  dark: {
    background: "#201719",
    paper: "#2B2023",
    text: "#F3E5DC",
    textSecondary: "#CDB6AE",
    accent: "#E2A6A8",
    contrastText: "#201719",
    border: "#5B4346",
  },
};

const headingFont = '"Cormorant Garamond", Georgia, serif';
const bodyFont = '"EB Garamond", Georgia, serif';

function buildTheme(mode) {
  const colors = palettes[mode];
  const accent = { main: colors.accent, contrastText: colors.contrastText };
  // Cormorant's old-style numbers make a 1 look like an I, so headings use modern ones.
  const heading = { fontFamily: headingFont, fontWeight: 500, fontVariantNumeric: "lining-nums" };
  return createTheme({
    palette: {
      mode,
      primary: accent,
      secondary: accent,
      divider: colors.border,
      text: { primary: colors.text, secondary: colors.textSecondary },
      background: { default: colors.background, paper: colors.paper },
    },
    typography: {
      fontFamily: bodyFont,
      fontSize: 16,
      h1: heading,
      h2: heading,
      h3: heading,
      h4: heading,
      h5: heading,
      h6: { ...heading, fontWeight: 600 },
      subtitle1: { fontFamily: headingFont, fontSize: "1.15rem" },
      button: { textTransform: "none", fontSize: "1rem" },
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
            animation: `${fadeUp} 0.6s ease-out both`,
            "@media (prefers-reduced-motion: reduce)": { animation: "none" },
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { borderRadius: 999, paddingLeft: 20, paddingRight: 20 } },
      },
      MuiTab: {
        styleOverrides: { root: { fontFamily: headingFont, fontSize: "1.1rem", fontWeight: 500 } },
      },
    },
  });
}

export const weddingThemes = { light: buildTheme("light"), dark: buildTheme("dark") };
