import { useLocation } from "react-router";
import { useBackToClose } from "./useBackToClose.js";

// The album's name tells apart two parts of a page that show the same photo.
export function useOpenPhoto(photos, album) {
  const { state } = useLocation();
  const start = state?.album === album ? photos.findIndex((photo) => photo.src === state.photo) : -1;
  const { open, close } = useBackToClose(start !== -1);

  return { start, open: (photo) => open({ album, photo: photo.src }), close };
}
