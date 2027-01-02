import PropTypes from "prop-types";
import { Box, Typography } from "@mui/material";
import { focusRing } from "./styles.js";

const TOP = 12;

const styles = {
  row: {
    position: "relative",
    // The stops' own padding already leaves space above them.
    marginTop: "-16px",
    marginBottom: "8px",
  },
  line: {
    position: "absolute",
    height: "2px",
    backgroundColor: "divider",
  },
  lineFill: {
    height: "100%",
    backgroundColor: "secondary.main",
    transition: "width 0.4s ease",
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
  },
  stop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    maxWidth: "100%",
    aspectRatio: "1",
    marginBottom: "8px",
    border: 2,
    borderColor: "divider",
    borderRadius: "50%",
    overflow: "hidden",
    backgroundColor: "background.paper",
    color: "text.secondary",
    fontSize: "26px",
    transition: "all 0.3s ease",
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
    ".Mui-focusVisible > &": { ...focusRing, outlineOffset: "3px" },
  },
  textTop: {
    textWrap: "balance",
  },
  textTitle: {
    lineHeight: 1.3,
  },
  // Only for a mouse, because a tap would leave the outline on after swiping away.
  hoverable: {
    "@media (hover: hover)": {
      "button:hover > &": { borderColor: "secondary.main", color: "secondary.main" },
    },
  },
  reached: {
    borderColor: "secondary.main",
    color: "secondary.main",
  },
  selected: {
    borderColor: "secondary.main",
    backgroundColor: "secondary.main",
    color: "secondary.contrastText",
    transform: "scale(1.12)",
  },
};

// For the button around a stop and its label.
export const stopButton = {
  minWidth: 0,
  // Lets a long word run slightly past its stop instead of cutting it off.
  overflow: "visible",
  padding: `${TOP}px 4px 8px`,
  justifyContent: "flex-start",
  color: "text.primary",
};

// Shrinks labels on phones, so they fit side by side however many stops there are.
const fitLabel = (fontSize, count) => `min(${fontSize}, ${19 / count}vw)`;

export const stopLabel = (count) => ({
  fontSize: { xs: fitLabel("0.75rem", count), sm: "0.9rem" },
  lineHeight: 1.25,
  textWrap: "balance",
});

// A small line above a bold one.
export function StopText({ top, title, count }) {
  const size = (variant) => ({ typography }) => ({ fontSize: fitLabel(typography[variant].fontSize, count) });
  return (
    <>
      <Typography component="span" variant="body2" sx={[styles.textTop, size("body2")]}>{top}</Typography>
      <Typography component="span" variant="h6" sx={[styles.textTitle, size("h6")]}>{title}</Typography>
    </>
  );
}

StopText.propTypes = {
  top: PropTypes.string,
  title: PropTypes.string.isRequired,
  count: PropTypes.number.isRequired,
};

export function Stop({ size, reached, selected, children }) {
  return (
    <Box
      style={{ width: size }}
      sx={[styles.stop, reached && styles.reached, selected ? styles.selected : styles.hoverable]}
    >
      {children}
    </Box>
  );
}

const sizeShape = PropTypes.oneOfType([PropTypes.number, PropTypes.string]);

Stop.propTypes = {
  size: sizeShape.isRequired,
  reached: PropTypes.bool.isRequired,
  selected: PropTypes.bool.isRequired,
  children: PropTypes.node.isRequired,
};

// A row of evenly spaced stops. The line through them can fill up to the selected one.
export function StopRow({ count, selected, stopSize, line = false, fill = line, children }) {
  const last = count - 1;
  const size = typeof stopSize === "number" ? `${stopSize}px` : stopSize;
  // The line runs between the middles of the first and last stops.
  const lineEnd = `${50 / count}%`;
  return (
    <Box sx={styles.row}>
      {line ? (
        <Box sx={styles.line} style={{ top: `calc(${TOP - 1}px + ${size} / 2)`, left: lineEnd, right: lineEnd }}>
          {fill ? <Box sx={styles.lineFill} style={{ width: last > 0 ? `${(100 * selected) / last}%` : 0 }} /> : null}
        </Box>
      ) : null}
      {children}
    </Box>
  );
}

StopRow.propTypes = {
  count: PropTypes.number.isRequired,
  selected: PropTypes.number.isRequired,
  stopSize: sizeShape.isRequired,
  line: PropTypes.bool,
  fill: PropTypes.bool,
  children: PropTypes.node.isRequired,
};
