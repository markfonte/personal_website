import { useEffect, useState } from "react";
import { vibrate } from "../shared/util/vibrate.js";
import { weddingLogin } from "./api.js";

const WRONG = [40, 80, 40];

const TOO_MANY = "Too many attempts. Try again later.";

// Being logged out is the normal reason to see the password page, so it isn't an error at first.
const LOAD_ERRORS = {
  unauthorized: "",
  "too-many": TOO_MANY,
  "bad-link": "That link didn't work. Enter the password from your invitation.",
};
const LOGIN_ERRORS = { unauthorized: "Incorrect password.", "too-many": TOO_MANY };

// Loads what's behind a password, which works right away for someone who is already logged in.
// Pass functions that stay the same between renders, or it loads again.
export function useLogin(path, load, onEnter) {
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    const abortController = new window.AbortController();
    load(abortController.signal)
      .then(onEnter)
      .catch((err) => {
        if (err.name === "AbortError") {
          return;
        }
        setError(LOAD_ERRORS[err.message] ?? "Something went wrong. Reload the page and try again.");
        setStatus("login");
      });
    return () => abortController.abort();
  }, [load, onEnter]);

  const logIn = (password) => {
    setError("");
    setStatus("submitting");
    weddingLogin(path, password)
      .then(onEnter)
      .catch((err) => {
        vibrate(WRONG);
        setError(LOGIN_ERRORS[err.message] ?? "Something went wrong. Try again.");
        setStatus("login");
      });
  };

  return {
    loading: status === "loading",
    form: { submitting: status === "submitting", error, onSubmit: logIn },
  };
}
