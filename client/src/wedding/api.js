// Matches the limits the API enforces in api/db/rsvp.js, and for roses in api/routes/wedding.js.
export const LIMITS = { name: 100, dietary: 300, song: 200, songs: 5, note: 1000, list: 20, roses: 500 };

export function isWeddingPath(pathname) {
  return /^\/(ellie|wedding)(\/|$)/i.test(pathname);
}

function weddingRequest(path, options) {
  return fetch(import.meta.env.VITE_API_URL + "wedding/" + path, {
    credentials: "include",
    ...options,
  });
}

export function weddingPhotoUrl(file) {
  return import.meta.env.VITE_API_URL + "wedding/photos/" + encodeURIComponent(file);
}

export function weddingPost(path, body, options) {
  return weddingRequest(path, {
    ...options,
    method: "post",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

// Only a 401 means the password is wrong or the login has ended. Anything not listed is a problem with the server.
const errors = { 400: "invalid", 401: "unauthorized", 404: "not-found", 429: "too-many" };

export function readResponse(response) {
  if (!response.ok) {
    throw new Error(errors[response.status] || "failed");
  }
  return response.json();
}

export function weddingLogin(path, password) {
  return weddingPost(path, { password }).then(readResponse);
}

export function weddingLoad(path, signal) {
  return weddingRequest(path, { method: "get", signal }).then(readResponse);
}

// Resolves to the whole updated list, or throws an error whose message is ready to show.
export async function changeGuests(action, body) {
  const response = await weddingPost("admin/guests/" + action, body).catch(() => null);
  const data = response ? await response.json().catch(() => ({})) : {};
  if (data.ok) {
    return data.parties;
  }
  throw new Error(data.name
    ? `Another party already has the name ${data.name}.`
    : "Something went wrong. Reload the page and try again.");
}
