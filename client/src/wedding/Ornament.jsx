import PropTypes from "prop-types";
import { Box } from "@mui/material";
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

export default function Ornament() {
  return (
    <Box sx={styles.root}>
      <Rose size={20} />
    </Box>
  );
}
