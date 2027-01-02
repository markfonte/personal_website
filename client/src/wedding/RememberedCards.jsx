import { useRef, useState } from "react";
import PropTypes from "prop-types";
import SwipeCards from "../shared/SwipeCards.jsx";
import { lastSeen, saveSeen } from "./seen.js";

// Without a start, it opens on the card this browser showed last.
export default function RememberedCards({ id, items, start, ...props }) {
  const [firstShown] = useState(() => start ?? Math.max(items.findIndex((item) => item.title === lastSeen(id)), 0));
  // Opening on its own choice isn't worth saving, but following a link to a card is.
  const savedTitle = useRef(start === undefined ? items[firstShown].title : null);

  const save = (index) => {
    const { title } = items[index];
    if (title === savedTitle.current) {
      return;
    }
    savedTitle.current = title;
    saveSeen(id, title);
    if (index !== firstShown) {
      // Drops a link's ?open=, so reloading or going back doesn't return to its card.
      window.history.replaceState(window.history.state, "", window.location.pathname);
    }
  };

  return <SwipeCards {...props} id={id} items={items} start={firstShown} onSettle={save} />;
}

RememberedCards.propTypes = {
  id: PropTypes.string.isRequired,
  items: PropTypes.arrayOf(PropTypes.shape({ title: PropTypes.string.isRequired })).isRequired,
  start: PropTypes.number,
};
