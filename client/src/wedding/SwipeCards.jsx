import { useEffect, useLayoutEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Box, Tab, Tabs, ToggleButton, ToggleButtonGroup } from "@mui/material";
import { lastSeen, saveSeen } from "./seen.js";
import { Stop, StopRow, stopButton } from "./Stops.jsx";
import { focusRing } from "./styles.js";

// Long enough to slide past a card without stopping on it.
export const SETTLE_MS = 300;

const styles = {
  groups: {
    marginBottom: "28px",
    "& > .MuiToggleButton-root": {
      minHeight: "40px",
      padding: "4px 20px",
      borderColor: "divider",
      color: "text.primary",
      "&:first-of-type": { borderRadius: "999px 0 0 999px" },
      "&:last-of-type": { borderRadius: "0 999px 999px 0" },
      "&.Mui-selected, &.Mui-selected:hover": { color: "secondary.contrastText", backgroundColor: "secondary.main" },
      "&.Mui-focusVisible": { zIndex: 1, ...focusRing },
    },
  },
  tab: {
    ...stopButton,
    textTransform: "none",
    letterSpacing: "normal",
  },
  // As tall as the open card, so a short one doesn't leave a gap below it.
  // iPhones stop a swipe between two cards if the row itself changes size, so this goes around it.
  frame: {
    transition: "height 0.25s",
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
    overflow: "clip",
    marginX: { xs: "-8px", sm: 0 },
  },
  // Phones swipe between the cards, and see the edge of the next one.
  cards: {
    // Each card's offsetLeft is measured from here.
    position: "relative",
    display: "flex",
    alignItems: "flex-start",
    gap: "12px",
    overflowX: "auto",
    overflowY: "hidden",
    overscrollBehaviorX: "contain",
    scrollSnapType: "x mandatory",
    scrollBehavior: "smooth",
    "@media (prefers-reduced-motion: reduce)": { scrollBehavior: "auto" },
    scrollbarWidth: "none",
    "&::-webkit-scrollbar": { display: "none" },
  },
  level: {
    alignItems: { md: "stretch" },
  },
  card: {
    flex: { xs: "0 0 calc(100% - 24px)", sm: "0 0 100%" },
    minWidth: 0,
    scrollSnapAlign: "start",
    scrollSnapStop: "always",
    "&:only-child": { flexBasis: "100%" },
    // The row cuts off anything drawn outside it.
    outlineOffset: "-2px",
  },
};

// A row of round stops above a row of cards. Picking a stop slides to its card, and swiping the cards moves the stops.
// Without a start, it opens on the card this browser showed last. Something between the two can follow and change the card,
// and start over when the open card's stop is picked again.
// With groups of the items, it only shows the stops in the open card's group, below a button for each group.
export default function SwipeCards({
  id,
  label,
  items,
  groups = [],
  start,
  stopSize = 48,
  line = false,
  level = false,
  renderStop,
  renderLabel,
  renderBetween,
  renderCard,
}) {
  const [firstShown] = useState(() => start ?? Math.max(items.findIndex((item) => item.title === lastSeen(id)), 0));
  const [selected, setSelected] = useState(firstShown);
  const [timesRepicked, setTimesRepicked] = useState(0);
  const frame = useRef(null);
  const cards = useRef(null);
  const last = items.length - 1;
  const { title } = items[selected];
  const group = groups.find(({ entries }) => entries.includes(items[selected]));
  const stops = group?.entries ?? items;
  // Opening on its own choice isn't worth saving, but following a link to a card is.
  const savedTitle = useRef(start === undefined ? title : null);

  const scrollToCard = (index, behavior) => {
    cards.current.scrollTo({ left: cards.current.children[index].offsetLeft, behavior });
  };

  useLayoutEffect(() => scrollToCard(firstShown, "instant"), [firstShown]);

  useEffect(() => {
    if (title === savedTitle.current) {
      return undefined;
    }
    const timer = setTimeout(() => {
      savedTitle.current = title;
      saveSeen(id, title);
      if (selected !== firstShown) {
        // Drops a link's ?open=, so reloading or going back doesn't return to its card.
        window.history.replaceState(window.history.state, "", window.location.pathname);
      }
    }, SETTLE_MS);
    return () => clearTimeout(timer);
  }, [id, title, selected, firstShown]);

  useLayoutEffect(() => {
    const card = cards.current.children[selected];
    const fit = () => {
      frame.current.style.height = card.getBoundingClientRect().height + "px";
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(card);
    return () => observer.disconnect();
  }, [selected]);

  // The stops follow the cards, so a tap, a swipe and the arrow keys all work the same way.
  const handleScroll = ({ currentTarget: { scrollLeft, scrollWidth, clientWidth } }) => {
    setSelected(Math.round((scrollLeft / (scrollWidth - clientWidth)) * last) || 0);
  };

  return (
    <>
      {groups.length > 1 ? (
        <ToggleButtonGroup
          exclusive
          value={groups.indexOf(group)}
          onChange={(_, index) => index !== null && scrollToCard(items.indexOf(groups[index].entries[0]), "instant")}
          aria-label={label}
          sx={styles.groups}
        >
          {groups.map(({ heading }, index) => (
            <ToggleButton key={index} disableRipple value={index}>{heading || label}</ToggleButton>
          ))}
        </ToggleButtonGroup>
      ) : null}
      <StopRow count={stops.length} selected={selected} stopSize={stopSize} line={line}>
        <Tabs
          value={selected}
          onChange={(_, index) => scrollToCard(index)}
          variant="fullWidth"
          selectionFollowsFocus
          aria-label={group?.heading || label}
          slotProps={{ indicator: { hidden: true } }}
        >
          {items.map((item, index) => stops.includes(item) && (
            <Tab
              key={item.title}
              value={index}
              disableRipple
              id={`${id}-tab-${index}`}
              aria-controls={`${id}-card-${index}`}
              onClick={() => index === selected && setTimesRepicked(timesRepicked + 1)}
              sx={styles.tab}
              label={
                <>
                  <Stop size={stopSize} reached={line && index < selected} selected={index === selected}>
                    {renderStop(item)}
                  </Stop>
                  {renderLabel(item)}
                </>
              }
            />
          ))}
        </Tabs>
      </StopRow>
      {renderBetween?.(selected, scrollToCard, timesRepicked)}
      <Box ref={frame} sx={styles.frame}>
        <Box ref={cards} sx={[styles.cards, level && styles.level]} onScroll={handleScroll}>
          {items.map((item, index) => (
            <Box
              key={item.title}
              role="tabpanel"
              tabIndex={0}
              id={`${id}-card-${index}`}
              aria-labelledby={`${id}-tab-${index}`}
              inert={index !== selected}
              sx={styles.card}
            >
              {renderCard(item, scrollToCard)}
            </Box>
          ))}
        </Box>
      </Box>
    </>
  );
}

SwipeCards.propTypes = {
  id: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  items: PropTypes.arrayOf(PropTypes.shape({ title: PropTypes.string.isRequired })).isRequired,
  groups: PropTypes.arrayOf(PropTypes.shape({ heading: PropTypes.string, entries: PropTypes.array.isRequired })),
  start: PropTypes.number,
  stopSize: PropTypes.number,
  line: PropTypes.bool,
  // Gives the cards one height on wide screens, for cards that can fill it.
  level: PropTypes.bool,
  renderStop: PropTypes.func.isRequired,
  renderLabel: PropTypes.func.isRequired,
  renderBetween: PropTypes.func,
  renderCard: PropTypes.func.isRequired,
};
