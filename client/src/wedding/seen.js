import { getCookie } from "../shared/util/Cookies.js";
import { weddingPost } from "./api.js";

// The API sets the cookie, because Safari forgets anything a page saves by itself within 7 days.
export function saveSeen(page, item) {
  weddingPost("seen", { page, item }).catch(() => {});
}

export function lastSeen(page) {
  return decodeURIComponent(getCookie("wedding_seen_" + page));
}
