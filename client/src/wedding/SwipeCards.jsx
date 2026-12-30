import { useEffect, useLayoutEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Box, Tab, Tabs } from "@mui/material";
import { lastSeen, saveSeen } from "./seen.js";
import { Stop, StopRow, stopButton } from "./Stops.jsx";

// Long enough to slide past a card without saving it.
const SETTLE_MS = 300;

const styles = {
  tab: {
    ...stopButton,
    textTransform: "none",
    letterSpacing: "normal",
  },
  // Phones swipe between the cards, and see the edge of the next one.
  cards: {
    // Each card's offsetLeft is measured from here.
    position: "relative",
    display: "flex",
    alignItems: { xs: "flex-start", md: "stretch" },
    gap: "12px",
    // As tall as the open card, so a short one doesn't leave a gap below it.
    height: { xs: "var(--card-height)", md: "auto" },
    transition: "height 0.25s",
    overflowX: "auto",
    overflowY: "hidden",
    overscrollBehaviorX: "contain",
    scrollSnapType: "x mandatory",
    scrollBehavior: "smooth",
    "@media (prefers-reduced-motion: reduce)": { scrollBehavior: "auto", transition: "none" },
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
    // The row cuts off anything drawn outside it.
    outlineOffset: "-2px",
  },
};

// A row of round stops above a row of cards. Picking a stop slides to its card, and swiping the cards moves the stops.
// Without a start, it opens on the card this browser showed last. Something between the two can follow and change the card,
// and start over when the open card's stop is picked again.
export default function SwipeCards({
  id,
  label,
  items,
  start,
  stopSize = 48,
  line = false,
  renderStop,
  renderLabel,
  renderBetween,
  renderCard,
}) {
  const [firstShown] = useState(() => start ?? Math.max(items.findIndex((item) => item.title === lastSeen(id)), 0));
  const [selected, setSelected] = useState(firstShown);
  const [timesRepicked, setTimesRepicked] = useState(0);
  const cards = useRef(null);
  const last = items.length - 1;
  const { title } = items[selected];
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
    const fit = () => cards.current.style.setProperty("--card-height", card.getBoundingClientRect().height + "px");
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
      <StopRow count={items.length} selected={selected} stopSize={stopSize} line={line}>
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
      <Box ref={cards} sx={styles.cards} onScroll={handleScroll}>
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
  renderBetween: PropTypes.func,
  renderCard: PropTypes.func.isRequired,
};
