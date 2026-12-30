import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import PropTypes from "prop-types";
import { IconButton, InputBase, Paper, Tooltip, Typography } from "@mui/material";
import { Close, Search } from "@mui/icons-material";
import { useScrolledDown } from "../shared/ScrollToTop.jsx";

const styles = {
  root: {
    position: "fixed",
    bottom: 24,
    right: 24,
    zIndex: "fab",
    border: 1,
    borderColor: "divider",
    borderRadius: "999px",
    transition: "bottom 0.2s",
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
  },
  aboveBackToTop: {
    bottom: 88,
  },
  // With the border, the same size as the back to top button.
  button: {
    width: 46,
    height: 46,
  },
  box: {
    width: 360,
    maxWidth: "calc(100vw - 32px)",
    height: 48,
    display: "flex",
    alignItems: "center",
    gap: "8px",
    paddingLeft: "16px",
    paddingRight: "4px",
    // On touch screens the keyboard would cover it at the bottom.
    "@media (pointer: coarse)": { top: 8, bottom: "auto", right: 16 },
  },
  count: {
    whiteSpace: "nowrap",
  },
};

export default function WeddingSearch({ value, onChange, count }) {
  const [open, setOpen] = useState(false);
  const button = useRef(null);
  const scrolledDown = useScrolledDown();

  const close = () => {
    // The button has to be back on the page before it can take the focus.
    flushSync(() => {
      onChange("");
      setOpen(false);
    });
    button.current.focus();
  };

  const handleKeyDown = (event) => {
    if (open && event.key === "Escape") {
      close();
    }
  };

  return (
    <Paper
      role="search"
      elevation={6}
      sx={[styles.root, scrolledDown && styles.aboveBackToTop, open && styles.box]}
      onKeyDown={handleKeyDown}
    >
      {open ? (
        <>
          <Search color="secondary" />
          <InputBase
            autoFocus
            fullWidth
            placeholder="Search names"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            slotProps={{ input: { "aria-label": "Search names" } }}
          />
          <Typography variant="body2" color="text.secondary" role="status" sx={styles.count}>
            {count}
          </Typography>
          <IconButton aria-label="Close search" onClick={close}>
            <Close />
          </IconButton>
        </>
      ) : (
        <Tooltip title="search names" arrow placement="left">
          <IconButton
            ref={button}
            color="secondary"
            aria-label="search names"
            sx={styles.button}
            onClick={() => setOpen(true)}
          >
            <Search />
          </IconButton>
        </Tooltip>
      )}
    </Paper>
  );
}

WeddingSearch.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  count: PropTypes.string.isRequired,
};
