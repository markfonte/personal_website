import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { Box, Fab, Tooltip, Zoom } from '@mui/material';
import KeyboardArrowUp from '@mui/icons-material/KeyboardArrowUp';
import { followScroll, scrollBehavior } from './util/scroll.js';

const SHOW_AFTER_PX = 240;

const styles = {
  fab: {
    position: 'fixed',
    bottom: 24,
    right: 24,
    zIndex: 1200,
  },
  // The wedding admin page has its search button in the corner.
  aboveSearch: {
    bottom: 88,
  },
};

function useScrolledBackUp() {
  const [scrolledBackUp, setScrolledBackUp] = useState(false);

  useEffect(() => {
    let last = { y: 0, movesUp: 0 };

    const onScroll = () => {
      last = followScroll(last, window.scrollY, document.documentElement.scrollHeight - window.innerHeight);
      // A single move can be the page jumping by itself, such as to what a search found.
      setScrolledBackUp(last.movesUp > 1 && last.y > SHOW_AFTER_PX);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return scrolledBackUp;
}

export default function ScrollToTop() {
  const { pathname } = useLocation();
  // On phones it would cover the fields of the RSVP.
  const visible = useScrolledBackUp() && !pathname.startsWith('/ellie/rsvp');

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  };

  return (
    <Zoom in={visible} unmountOnExit>
      <Box sx={[styles.fab, pathname.startsWith('/ellie/admin') && styles.aboveSearch]}>
        <Tooltip title="back to top" arrow placement="left">
          <Fab
            color="secondary"
            size="medium"
            aria-label="back to top"
            onClick={scrollToTop}
          >
            <KeyboardArrowUp />
          </Fab>
        </Tooltip>
      </Box>
    </Zoom>
  );
}
