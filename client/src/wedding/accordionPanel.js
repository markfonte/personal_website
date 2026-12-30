import { alpha } from "@mui/material/styles";

export const tint = (amount) => ({ palette }) => alpha(palette.secondary.main, amount);

// An accordion that stands on its own, with a tinted title.
export const accordionPanel = {
  width: "100%",
  border: 1,
  borderColor: "divider",
  // Doubled to win over the accordion's own corners.
  "&&": { borderRadius: "12px" },
  overflow: "hidden",
  "&::before": { display: "none" },
  "& .MuiAccordionSummary-root": {
    minHeight: "68px",
    backgroundColor: tint(0.08),
    "&:hover": { backgroundColor: tint(0.14) },
    "&.Mui-focusVisible": {
      borderRadius: "12px",
      outline: "2px solid",
      outlineOffset: "-4px",
    },
  },
  // App.css puts the arrow in the corner.
  "&& .MuiAccordionSummary-expandIconWrapper": { top: "22px", right: "16px", color: "secondary.main" },
};
