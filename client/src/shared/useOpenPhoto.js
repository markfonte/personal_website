import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router";

// Keeps the open photo in the browser's history, so going back closes it instead of leaving the page.
// The album's name tells apart two parts of a page that show the same photo.
export function useOpenPhoto(photos, album) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const start = state?.album === album ? photos.findIndex((photo) => photo.src === state.photo) : -1;

  useEffect(() => {
    if (start !== -1) {
      return undefined;
    }
    // When a photo closes, this runs just before the browser scrolls, so it waits for that.
    const timer = setTimeout(() => {
      window.history.scrollRestoration = "auto";
    });
    return () => clearTimeout(timer);
  }, [start]);

  return {
    start,
    open: (photo) => {
      // Otherwise closing the photo can jump to the card named after the # in the address.
      window.history.scrollRestoration = "manual";
      navigate(".", { state: { album, photo: photo.src } });
    },
    // A second tap while the photo fades out would go back past this page.
    close: () => {
      if (start !== -1) {
        navigate(-1);
      }
    },
  };
}
