import { useEffect } from "react";
import { useNavigate } from "react-router";

// Keeps whatever covers the page in the browser's history, so going back closes it instead of leaving the page.
export function useBackToClose(isOpen) {
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      return undefined;
    }
    // On closing, this runs just before the browser scrolls, so it waits for that.
    const timer = setTimeout(() => {
      window.history.scrollRestoration = "auto";
    });
    return () => clearTimeout(timer);
  }, [isOpen]);

  return {
    open: (state) => {
      // Otherwise closing it can jump to the card named after the # in the address.
      window.history.scrollRestoration = "manual";
      navigate(".", { state });
    },
    // A second tap while it fades out would go back past this page.
    close: () => {
      if (isOpen) {
        navigate(-1);
      }
    },
  };
}
