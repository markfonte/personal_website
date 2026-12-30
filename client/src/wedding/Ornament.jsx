import PropTypes from "prop-types";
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
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.15"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 4.6c-1.9 0-3.2 1.2-3.2 2.7 0 1.3 1 2.2 2.4 2.2 1.1 0 1.9-.7 1.9-1.6 0-.8-.6-1.3-1.3-1.3-.6 0-1 .4-1 .9" />
      <path d="M8.8 7.3C7.4 7.6 6.5 8.7 6.6 10c.2 2 2.5 3.4 5.4 3.4s5.2-1.4 5.4-3.4c.1-1.4-.9-2.5-2.4-2.8" />
      <path d="M15 7.2c0-1.5-1.2-2.6-3-2.6" />
      <path d="M12 13.4v7.2" />
      <path d="M12 17.2c-1.1-1.5-2.8-1.9-4.2-1.3.9 1.3 2.5 1.8 4.2 1.3z" />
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
