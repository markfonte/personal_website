import { alpha } from "@mui/material/styles";

export const tint = (amount) => ({ palette }) => alpha(palette.secondary.main, amount);

export const bordered = { border: 1, borderColor: "divider", borderRadius: "12px" };

// Around the button that the keyboard is on.
export const focusRing = { outline: "2px solid", outlineColor: "text.primary", outlineOffset: "2px" };
