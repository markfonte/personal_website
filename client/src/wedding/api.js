// Matches the limits the API enforces in api/db/rsvp.js.
export const LIMITS = { name: 100, dietary: 300, song: 200, note: 1000 };

export function isWeddingPath(pathname) {
  return pathname === "/wedding" || pathname === "/ellie" || pathname.startsWith("/ellie/");
}

export function weddingRequest(path, options = {}) {
  return fetch(import.meta.env.VITE_API_URL + "wedding/" + path, {
    credentials: "include",
    ...options,
  });
}

export function weddingPhotoUrl(file) {
  return import.meta.env.VITE_API_URL + "wedding/photos/" + encodeURIComponent(file);
}

export function weddingPost(path, body) {
  return weddingRequest(path, {
    method: "post",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

export function weddingLogin(path, password) {
  return weddingPost(path, { password }).then((response) => {
    if (response.status === 429) {
      throw new Error("too-many");
    }
    if (!response.ok) {
      throw new Error("unauthorized");
    }
    return response.json();
  });
}
