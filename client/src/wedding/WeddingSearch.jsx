import { useEffect, useRef, useState } from "react";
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
    // Phones misplace anything fixed to the screen as the keyboard opens, so there it heads the lists.
    "@media (pointer: coarse)": {
      position: "sticky",
      top: 8,
      bottom: "auto",
      right: "auto",
      width: "100%",
      maxWidth: "none",
    },
  },
  count: {
    whiteSpace: "nowrap",
  },
};

export default function WeddingSearch({ value, onChange, onOpen, count }) {
  const [open, setOpen] = useState(false);
  const button = useRef(null);
  const input = useRef(null);
  const scrolledDown = useScrolledDown();

  // Scrolling puts the keyboard away, because phones only keep the box in place while it's closed.
  useEffect(() => {
    if (!open) {
      return undefined;
    }
    const hideKeyboard = () => input.current.blur();
    document.addEventListener("touchmove", hideKeyboard, { passive: true });
    return () => document.removeEventListener("touchmove", hideKeyboard);
  }, [open]);

  const handleOpen = () => {
    // Phones only show the keyboard if the field takes the focus during the tap.
    flushSync(() => setOpen(true));
    onOpen();
    input.current.focus({ preventScroll: true });
  };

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
            inputRef={input}
            fullWidth
            placeholder="Search names"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            slotProps={{
              input: { "aria-label": "Search names", autoComplete: "off", autoCorrect: "off", spellCheck: false },
            }}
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
            onClick={handleOpen}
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
  onOpen: PropTypes.func.isRequired,
  count: PropTypes.string.isRequired,
};
