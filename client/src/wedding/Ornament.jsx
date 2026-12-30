import PropTypes from "prop-types";
import { Box, Typography } from "@mui/material";
import { ROSE_GRID, ROSE_LINE_WIDTH, ROSE_PATHS } from "./rose.js";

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
    gap: "10px",
    margin: "6px 0 14px",
    color: "secondary.main",
    "&::before": line,
    "&::after": line,
  },
  family: {
    color: "gold.main",
  },
  label: {
    fontSize: "0.85rem",
    fontWeight: 500,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
  },
};

// A line-drawn rose, for Ellie Rose.
export function Rose({ size }) {
  return (
    <svg
      viewBox={`0 0 ${ROSE_GRID} ${ROSE_GRID}`}
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={ROSE_LINE_WIDTH}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ROSE_PATHS.map((path) => <path key={path} d={path} />)}
    </svg>
  );
}

Rose.propTypes = {
  size: PropTypes.number.isRequired,
};

// Guests invited to the private events get a gold one that says so.
export default function Ornament({ family = false }) {
  return (
    <Box sx={[styles.root, family && styles.family]}>
      <Rose size={20} />
      {family ? (
        <>
          <Typography component="span" sx={styles.label}>Family</Typography>
          <Rose size={20} />
        </>
      ) : null}
    </Box>
  );
}

Ornament.propTypes = {
  family: PropTypes.bool,
};
