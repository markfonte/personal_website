// Matches the limits the API enforces in api/db/rsvp.js.
export const LIMITS = { name: 100, dietary: 300, song: 200, songs: 3, note: 1000, list: 20 };

export function isWeddingPath(pathname) {
  return /^\/(ellie|wedding)(\/|$)/.test(pathname);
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

export function weddingPost(path, body) {
  return weddingRequest(path, {
    method: "post",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

// Only a 401 means the password is wrong or the login has ended. Anything else is a problem with the server.
function readResponse(response) {
  if (response.status === 401) {
    throw new Error("unauthorized");
  }
  if (response.status === 429) {
    throw new Error("too-many");
  }
  if (!response.ok) {
    throw new Error("failed");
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
