import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { smoothScrollTo } from './util/scroll.js';

// Goes to the card named after the # in the address. Put it next to the cards, so it runs once they've loaded.
export default function ScrollToCard() {
  const { hash, key } = useLocation();
  const [arrival] = useState(key);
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
        // Only links on the page scroll there. Opening the page on a card jumps to it, as browsers normally do.
        if (key === arrival) {
          card.scrollIntoView();
        } else {
          smoothScrollTo(card, 'start');
        }
        // Right after the page loads, browsers would draw the keyboard's ring around it even for a mouse or a finger.
        const focusVisible = document.activeElement === document.body ? false : undefined;
        const tab = document.querySelector(`[role=tab][aria-controls="${card.parentElement.id}"]`);
        const control = tab ?? card.querySelector('[role=tab][aria-selected=true], [aria-current=true], a');
        control?.focus({ preventScroll: true, focusVisible });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, key, arrival]);

  return null;
}
