import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Navigate, Outlet, Route, Routes } from "react-router";
import { Box, Card, CardContent, Snackbar, Typography } from "@mui/material";
import { keyframes } from "@emotion/react";
import { readResponse, weddingLoad, weddingLogin, weddingPost } from "./api.js";
import PasswordForm from "./PasswordForm.jsx";
import { forgetDraft } from "./rsvpDraft.js";
import { privateEvents } from "./schedule.js";
import { useLogin } from "./useLogin.js";
import WeddingHome from "./WeddingHome.jsx";
import WeddingLoading from "./WeddingLoading.jsx";
import WeddingNav from "./WeddingNav.jsx";
import { Cover, usePageTitle } from "./WeddingPage.jsx";

const weddingViews = {
  rsvp: lazy(() => import("./WeddingRsvp.jsx")),
  schedule: lazy(() => import("./WeddingSchedule.jsx")),
  hotels: lazy(() => import("./WeddingLodging.jsx")),
  "things-to-do": lazy(() => import("./WeddingThingsToDo.jsx")),
  faqs: lazy(() => import("./WeddingFaqs.jsx")),
  registry: lazy(() => import("./WeddingRegistry.jsx")),
};

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: none; }
`;

// Using "both" here would keep confetti above the song player, even after the fade.
const fadeIn = {
  animation: `${fadeUp} 0.6s ease-out backwards`,
  "@media (prefers-reduced-motion: reduce)": { animation: "none" },
};

const styles = {
  root: {
    ...fadeIn,
    display: "flex",
    justifyContent: "center",
    minHeight: "50vh",
  },
  card: {
    margin: "auto",
    maxWidth: "640px",
    width: "100%",
  },
  // Stays in place while the pages inside it change, so only the first one fades in.
  pages: fadeIn,
  description: {
    marginBottom: "16px",
    textWrap: "balance",
  },
};

// An invitation link can carry the password after a #, which browsers never send to the server.
// For someone who is already logged in, a link can add the private events but never takes anything away.
async function loadContent(signal) {
  const linkPassword = window.location.hash.slice(1);
  const content = await weddingLoad("content", signal).catch((err) => {
    if (!linkPassword || err.message !== "unauthorized") {
      throw err;
    }
  });
  if (!linkPassword || privateEvents(content).length > 0) {
    return content;
  }
  return weddingLogin("login", linkPassword).catch((err) => {
    if (content) {
      return content;
    }
    throw err.message === "unauthorized" ? new Error("bad-link") : err;
  });
}

export default function Wedding({ onAuthenticated = () => {} }) {
  const [content, setContent] = useState(null);
  const [guest, setGuest] = useState(null);
  const [forgetFailed, setForgetFailed] = useState(false);
  usePageTitle();

  const enter = useCallback((data) => {
    // Takes a link's password out of the address bar, so it isn't bookmarked or shared from there.
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    setContent(data);
    setGuest(data.guest);
    onAuthenticated(data);
  }, [onAuthenticated]);
  const { loading, form } = useLogin("login", loadContent, enter);

  // In a tab that already shows the site, opening a link only changes what's after the #.
  useEffect(() => {
    const openLink = () => window.location.reload();
    window.addEventListener("hashchange", openLink);
    return () => window.removeEventListener("hashchange", openLink);
  }, []);

  // Resolves to whether it worked.
  const forgetGuest = () => weddingPost("rsvp/forget", {})
    .then(readResponse)
    .then(() => {
      forgetDraft();
      setGuest(null);
      return true;
    })
    .catch(() => {
      setForgetFailed(true);
      return false;
    });

  if (content) {
    return (
      <>
        <WeddingNav />
        <Suspense fallback={<WeddingLoading />}>
          <Box sx={styles.pages}>
            <Routes>
              <Route element={<Outlet context={{ content, guest, setGuest, forgetGuest }} />}>
                <Route index element={<WeddingHome />} />
                {Object.entries(weddingViews).map(([segment, View]) => (
                  <Route key={segment} path={segment} element={<View />} />
                ))}
                <Route path="*" element={<Navigate to="/ellie" replace />} />
              </Route>
            </Routes>
          </Box>
        </Suspense>
        <Snackbar
          open={forgetFailed}
          autoHideDuration={6000}
          onClose={() => setForgetFailed(false)}
          message="Something went wrong, so your name might still be remembered. Try again."
        />
      </>
    );
  }

  if (loading) {
    return <WeddingLoading />;
  }

  return (
    <Box component="main" sx={styles.root}>
      <Card raised className="large-card" sx={styles.card}>
        <Cover short title="Ellie & Mark's Wedding" />
        <CardContent>
          <Typography variant="body1" sx={styles.description}>
            Welcome! Please enter the password to continue. If you&#39;re stuck,
            reach out to one of us ❤️
          </Typography>
          <PasswordForm username="Wedding guest" {...form} />
        </CardContent>
      </Card>
    </Box>
  );
}

Wedding.propTypes = {
  onAuthenticated: PropTypes.func,
};
