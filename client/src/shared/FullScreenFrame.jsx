import { useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { useLocation } from "react-router";
import { Box, GlobalStyles, IconButton, Tooltip, Unstable_TrapFocus as FocusTrap } from "@mui/material";
import { Close, Fullscreen } from "@mui/icons-material";
import { useBackToClose } from "./useBackToClose.js";

const styles = {
  frame: {
    position: "absolute",
    inset: 0,
    outline: "none",
  },
  fullScreen: {
    position: "fixed",
    zIndex: "modal",
    backgroundColor: "background.paper",
    // Fingers don't scroll or zoom the page behind it.
    touchAction: "none",
  },
  button: {
    position: "absolute",
    top: "6px",
    right: "6px",
  },
};

// Otherwise a mouse wheel over its buttons scrolls the page behind it.
const pageStaysStill = { body: { overflow: "hidden" } };

export function useFullScreen() {
  const fullScreen = Boolean(useLocation().state?.fullScreen);
  const { open, close } = useBackToClose(fullScreen);
  return { fullScreen, onToggle: () => (fullScreen ? close() : open({ fullScreen: true })) };
}

// Fills its space on the page or, in full screen, the whole screen.
export default function FullScreenFrame({ label, fullScreen, onToggle, buttonSx, children }) {
  const frame = useRef();
  const action = fullScreen ? "Close full screen" : "Full screen";

  useEffect(() => {
    if (!fullScreen) {
      return undefined;
    }
    const element = frame.current;
    return () => {
      // Turning the phone moves the page behind it, and a reload starts at the top.
      const { top, height } = element.getBoundingClientRect();
      const middle = top + height / 2;
      if (middle < 0 || middle > window.innerHeight) {
        element.scrollIntoView({ block: "center" });
      }
    };
  }, [fullScreen]);

  return (
    <FocusTrap open={fullScreen} disableRestoreFocus>
      <Box
        ref={frame}
        {...(fullScreen && { role: "dialog", "aria-modal": true, "aria-label": label })}
        tabIndex={-1}
        onKeyDown={({ key }) => fullScreen && key === "Escape" && onToggle()}
        sx={[styles.frame, fullScreen && styles.fullScreen]}
      >
        {fullScreen ? <GlobalStyles styles={pageStaysStill} /> : null}
        {children}
        <Tooltip title={action} placement="left" disableTouchListener>
          <IconButton color="secondary" aria-label={action} onClick={onToggle} sx={[styles.button, buttonSx]}>
            {fullScreen ? <Close /> : <Fullscreen />}
          </IconButton>
        </Tooltip>
      </Box>
    </FocusTrap>
  );
}

FullScreenFrame.propTypes = {
  label: PropTypes.string.isRequired,
  fullScreen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  buttonSx: PropTypes.object,
  children: PropTypes.node.isRequired,
};
