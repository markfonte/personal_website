import { useLayoutEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Box, Tab, Tabs } from "@mui/material";

const STOP_TOP = 12;

const styles = {
  stops: {
    position: "relative",
    // The stops' own padding already leaves space above them.
    marginTop: "-16px",
    marginBottom: "8px",
  },
  track: {
    position: "absolute",
    height: "2px",
    backgroundColor: "divider",
  },
  trackFill: {
    height: "100%",
    backgroundColor: "secondary.main",
    transition: "width 0.4s ease",
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
  },
  tab: {
    minWidth: 0,
    // Lets a long word run slightly past its stop instead of cutting it off.
    overflow: "visible",
    padding: `${STOP_TOP}px 4px 8px`,
    justifyContent: "flex-start",
    color: "text.primary",
    textTransform: "none",
    letterSpacing: "normal",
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
    // Only for a mouse, because a tap would leave the outline on after swiping away.
    "@media (hover: hover)": {
      ".MuiTab-root:not(.Mui-selected):hover > &": { borderColor: "secondary.main", color: "secondary.main" },
    },
    ".Mui-focusVisible > &": { outline: "2px solid", outlineColor: "text.primary", outlineOffset: "3px" },
  },
  reachedStop: {
    borderColor: "secondary.main",
    color: "secondary.main",
  },
  selectedStop: {
    borderColor: "secondary.main",
    backgroundColor: "secondary.main",
    color: "secondary.contrastText",
    transform: "scale(1.12)",
  },
  // Phones swipe between the cards, and see the edge of the next one.
  cards: {
    // Each card's offsetLeft is measured from here.
    position: "relative",
    display: "flex",
    alignItems: { xs: "flex-start", md: "stretch" },
    gap: "12px",
    overflowX: "auto",
    overscrollBehaviorX: "contain",
    scrollSnapType: "x mandatory",
    scrollBehavior: "smooth",
    "@media (prefers-reduced-motion: reduce)": { scrollBehavior: "auto" },
    scrollbarWidth: "none",
    "&::-webkit-scrollbar": { display: "none" },
    marginX: { xs: "-8px", sm: 0 },
  },
  card: {
    flex: { xs: "0 0 calc(100% - 24px)", sm: "0 0 100%" },
    minWidth: 0,
    scrollSnapAlign: "start",
    scrollSnapStop: "always",
    "&:only-child": { flexBasis: "100%" },
  },
};

// A row of round stops above a row of cards. Picking a stop slides to its card, and swiping the cards moves the stops.
export default function SwipeCards({ id, label, items, start = 0, stopSize = 48, line = false, renderStop, renderLabel, renderCard }) {
  const [selected, setSelected] = useState(start);
  const cards = useRef(null);
  const firstShown = useRef(start);
  const last = items.length - 1;

  const scrollToCard = (index, behavior) => {
    cards.current.scrollTo({ left: cards.current.children[index].offsetLeft, behavior });
  };

  useLayoutEffect(() => scrollToCard(firstShown.current, "instant"), []);

  // The stops follow the cards, so a tap, a swipe and the arrow keys all work the same way.
  const handleScroll = ({ currentTarget: { scrollLeft, scrollWidth, clientWidth } }) => {
    setSelected(Math.round((scrollLeft / (scrollWidth - clientWidth)) * last) || 0);
  };

  // The line runs between the middles of the first and last stops.
  const lineEnd = `${50 / items.length}%`;
  return (
    <>
      <Box sx={styles.stops}>
        {line ? (
          <Box sx={styles.track} style={{ top: STOP_TOP + stopSize / 2 - 1, left: lineEnd, right: lineEnd }}>
            <Box sx={styles.trackFill} style={{ width: last > 0 ? `${(100 * selected) / last}%` : 0 }} />
          </Box>
        ) : null}
        <Tabs
          value={selected}
          onChange={(_, index) => scrollToCard(index)}
          variant="fullWidth"
          selectionFollowsFocus
          aria-label={label}
          slotProps={{ indicator: { hidden: true } }}
        >
          {items.map((item, index) => (
            <Tab
              key={item.title}
              disableRipple
              id={`${id}-tab-${index}`}
              aria-controls={`${id}-card-${index}`}
              sx={styles.tab}
              label={
                <>
                  <Box
                    style={{ width: stopSize }}
                    sx={[
                      styles.stop,
                      line && index < selected && styles.reachedStop,
                      index === selected && styles.selectedStop,
                    ]}
                  >
                    {renderStop(item)}
                  </Box>
                  {renderLabel(item)}
                </>
              }
            />
          ))}
        </Tabs>
      </Box>
      <Box ref={cards} sx={styles.cards} onScroll={handleScroll}>
        {items.map((item, index) => (
          <Box
            key={item.title}
            role="tabpanel"
            id={`${id}-card-${index}`}
            aria-labelledby={`${id}-tab-${index}`}
            inert={index !== selected}
            sx={styles.card}
          >
            {renderCard(item)}
          </Box>
        ))}
      </Box>
    </>
  );
}

SwipeCards.propTypes = {
  id: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  items: PropTypes.arrayOf(PropTypes.shape({ title: PropTypes.string.isRequired })).isRequired,
  start: PropTypes.number,
  stopSize: PropTypes.number,
  line: PropTypes.bool,
  renderStop: PropTypes.func.isRequired,
  renderLabel: PropTypes.func.isRequired,
  renderCard: PropTypes.func.isRequired,
};
