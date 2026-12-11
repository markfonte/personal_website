import { Box } from "@mui/material";

const line = {
  content: '""',
  width: "48px",
  height: "1px",
  backgroundColor: "currentColor",
  opacity: 0.6,
};

const styles = {
  root: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    margin: "6px 0 14px",
    color: "secondary.main",
    "&::before": line,
    "&::after": line,
  },
  diamond: {
    width: "6px",
    height: "6px",
    border: "1px solid currentColor",
    transform: "rotate(45deg)",
  },
};

export default function Ornament() {
  return (
    <Box sx={styles.root} aria-hidden="true">
      <Box component="span" sx={styles.diamond} />
    </Box>
  );
}
