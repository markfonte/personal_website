import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { smoothScrollTo } from './util/scroll.js';

// Goes to the card named after the # in the address. Put it next to the cards, so it runs once they've loaded.
export default function ScrollToCard() {
  const { hash, key } = useLocation();
  const shown = useRef(null);

  useEffect(() => {
    // Closing a photo comes back to the same key, and shouldn't scroll to the card again.
    if (!hash || shown.current === key) {
      return undefined;
    }
    // By the next frame, the cards have settled on their heights.
    const frame = requestAnimationFrame(() => {
      const card = document.getElementById(hash.slice(1));
      if (card) {
        shown.current = key;
        smoothScrollTo(card, 'start');
        card.querySelector('.MuiAccordionSummary-root, a')?.focus({ preventScroll: true });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, key]);

  return null;
}
