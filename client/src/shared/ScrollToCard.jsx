import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { smoothScrollTo } from './util/scroll.js';

// Goes to the card named after the # in the address. Put it next to the cards, so it runs once they've loaded.
export default function ScrollToCard() {
  const { hash, key } = useLocation();

  useEffect(() => {
    const card = hash && document.getElementById(hash.slice(1));
    if (card) {
      smoothScrollTo(card, 'start');
      card.querySelector('.MuiAccordionSummary-root')?.focus({ preventScroll: true });
    }
  }, [hash, key]);

  return null;
}
