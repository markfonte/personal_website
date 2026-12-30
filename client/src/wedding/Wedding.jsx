import { Fragment, Suspense, lazy, useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Navigate, Outlet, Route, Routes, useOutletContext } from "react-router";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardMedia,
  Divider,
  IconButton,
  InputAdornment,
  Link,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { keyframes } from "@emotion/react";
import weddingCover from "../static/photos/wedding_cover.webp";
import { weddingLoad, weddingLogin, weddingPhotoUrl } from "./api.js";
import WeddingLoading from "./WeddingLoading.jsx";
import WeddingNav from "./WeddingNav.jsx";
import { weddingPages } from "./pages.js";
import Ornament from "./Ornament.jsx";

const weddingViews = {
  rsvp: lazy(() => import("./WeddingRsvp.jsx")),
  schedule: lazy(() => import("./WeddingSchedule.jsx")),
  photos: lazy(() => import("./WeddingPhotos.jsx")),
  registry: lazy(() => import("./WeddingRegistry.jsx")),
};

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: none; }
`;

// Using "both" here would keep the back to top button above the song player, even after the fade.
const fadeIn = {
  animation: `${fadeUp} 0.6s ease-out backwards`,
  "@media (prefers-reduced-motion: reduce)": { animation: "none" },
};

const titleSlotProps = { title: { component: "h2" } };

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
  page: {
    display: "flex",
    flexDirection: "column",
    minHeight: "50vh",
  },
  pageCard: {
    width: "100%",
  },
  sectionCard: {
    width: "100%",
    paddingTop: "16px",
    // Lets song suggestions run past the end of the card.
    overflow: "visible",
  },
  cover: {
    width: "100%",
    maxHeight: "360px",
    objectFit: "cover",
  },
  coverTitle: {
    textAlign: "center",
    paddingTop: "24px",
    paddingBottom: "8px",
  },
  description: {
    marginBottom: "16px",
  },
  entry: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "4px",
  },
  entryPhoto: {
    width: "96px",
    height: "96px",
    marginBottom: "8px",
  },
  details: {
    whiteSpace: "pre-line",
  },
  divider: {
    marginTop: "24px",
    marginBottom: "24px",
  },
  entryLink: {
    marginTop: "8px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
};

export function loginErrorMessage(error) {
  if (error.message === "too-many") {
    return "Too many attempts. Try again later.";
  }
  if (error.message === "unauthorized") {
    return "Incorrect password";
  }
  return "Something went wrong. Try again.";
}

// Being logged out is the normal reason to see the password page, so only other problems get a message.
export function loadErrorMessage(error) {
  return error.message === "unauthorized" ? "" : "Something went wrong. Reload the page and try again.";
}

export function mapsUrl(address) {
  return (
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(address)
  );
}

function WeddingHome() {
  const { content } = useOutletContext();
  const home = content.home || {};
  return (
    <Box sx={styles.page}>
      <Card raised className="large-card" sx={styles.pageCard}>
        <CardMedia
          component="img"
          image={weddingCover}
          alt="Wedding cover photo"
          sx={styles.cover}
        />
        <CardHeader
          title={home.date || "Coming soon."}
          subheader={home.location}
          slotProps={titleSlotProps}
          sx={styles.coverTitle}
        />
        <Ornament />
        {home.message ? (
          <CardContent>
            <Typography variant="body1" sx={styles.details}>
              {home.message}
            </Typography>
          </CardContent>
        ) : null}
      </Card>
    </Box>
  );
}

function WeddingEntry({ entry, titleComponent }) {
  return (
    <Box sx={styles.entry}>
      {entry.photo ? (
        <Avatar
          src={weddingPhotoUrl(entry.photo)}
          alt=""
          slotProps={{ img: { loading: "lazy" } }}
          sx={styles.entryPhoto}
        />
      ) : null}
      {entry.photoCredit ? (
        <Link variant="caption" color="text.secondary" href={entry.photoCredit.url}>
          {entry.photoCredit.label}
        </Link>
      ) : null}
      {entry.title ? <Typography variant="h6" component={titleComponent}>{entry.title}</Typography> : null}
      {entry.subtitle ? (
        <Typography variant="subtitle1" color="text.secondary">
          {entry.subtitle}
        </Typography>
      ) : null}
      {entry.address ? (
        <Link color="secondary" href={mapsUrl(entry.address)}>
          {entry.address}
        </Link>
      ) : null}
      {entry.details ? (
        <Typography variant="body1" sx={styles.details}>
          {entry.details}
        </Typography>
      ) : null}
      {entry.link ? (
        <Button
          variant="outlined"
          color="secondary"
          href={entry.link.url}
          sx={styles.entryLink}
        >
          {entry.link.label}
        </Button>
      ) : null}
    </Box>
  );
}

WeddingEntry.propTypes = {
  entry: PropTypes.shape({
    photo: PropTypes.string,
    photoCredit: PropTypes.shape({
      label: PropTypes.string,
      url: PropTypes.string,
    }),
    title: PropTypes.string,
    subtitle: PropTypes.string,
    address: PropTypes.string,
    details: PropTypes.string,
    link: PropTypes.shape({
      label: PropTypes.string,
      url: PropTypes.string,
    }),
  }).isRequired,
  titleComponent: PropTypes.string.isRequired,
};

export function WeddingPage({ title, children }) {
  return (
    <Box sx={styles.page}>
      <Card raised className="large-card" sx={styles.sectionCard}>
        <CardHeader className="card-header" title={title} slotProps={titleSlotProps} />
        <Ornament />
        <CardContent>{children}</CardContent>
      </Card>
    </Box>
  );
}

WeddingPage.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

function WeddingSection({ title, segment }) {
  const { content } = useOutletContext();
  const entries = Array.isArray(content[segment]) ? content[segment] : [];
  const grouped = entries.some((entry) => entry.heading);
  return (
    <WeddingPage title={title}>
      {entries.length > 0 ? (
        entries.map((entry, index) => (
          <Fragment key={index}>
            {index > 0 && !entries[index - 1].heading ? <Divider sx={styles.divider} /> : null}
            {entry.heading ? (
              <Typography variant="h5" component="h3" color="secondary" gutterBottom>
                {entry.heading}
              </Typography>
            ) : (
              <WeddingEntry entry={entry} titleComponent={grouped ? "h4" : "h3"} />
            )}
          </Fragment>
        ))
      ) : (
        <Typography variant="body1">Coming soon.</Typography>
      )}
    </WeddingPage>
  );
}

WeddingSection.propTypes = {
  title: PropTypes.string.isRequired,
  segment: PropTypes.string.isRequired,
};

// The site has two passwords, so a hidden username keeps password managers from saving one over the other.
export function PasswordForm({ username, submitting, error, onSubmit }) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const visibilityLabel = showPassword ? "Hide password" : "Show password";

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(password);
  };

  return (
    <Box component="form" sx={styles.form} onSubmit={handleSubmit}>
      <input type="text" name="username" autoComplete="username" value={username} readOnly hidden />
      {error ? <Alert severity="error">{error}</Alert> : null}
      <TextField
        autoFocus
        fullWidth
        type={showPassword ? "text" : "password"}
        label="Password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        slotProps={{
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <Tooltip title={visibilityLabel} arrow>
                  <IconButton
                    type="button"
                    aria-label={visibilityLabel}
                    onClick={() => setShowPassword(!showPassword)}
                    onMouseDown={(event) => event.preventDefault()}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </Tooltip>
              </InputAdornment>
            ),
          },
        }}
      />
      <Button
        type="submit"
        variant="contained"
        color="secondary"
        disabled={submitting || !password}
      >
        Enter
      </Button>
    </Box>
  );
}

PasswordForm.propTypes = {
  username: PropTypes.string.isRequired,
  submitting: PropTypes.bool.isRequired,
  error: PropTypes.string.isRequired,
  onSubmit: PropTypes.func.isRequired,
};

function linkErrorMessage(error) {
  return error.message === "unauthorized"
    ? "That link didn't work. Enter the password from your invitation."
    : loginErrorMessage(error);
}

export default function Wedding({ onAuthenticated = () => {} }) {
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [content, setContent] = useState(null);

  const enter = useCallback((data) => {
    // Takes a link's password out of the address bar, so it isn't bookmarked or shared from there.
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    setContent(data);
    setStatus("authed");
    onAuthenticated();
  }, [onAuthenticated]);

  useEffect(() => {
    document.title = "Ellie & Mark";

    const abortController = new window.AbortController();
    // An invitation link can carry the password after a #, which browsers never send to the server.
    const linkPassword = window.location.hash.slice(1);
    weddingLoad("content", abortController.signal)
      .catch((err) => {
        // Someone who is already logged in keeps that login, whichever password it came from.
        if (linkPassword && err.message === "unauthorized") {
          return weddingLogin("login", linkPassword);
        }
        throw err;
      })
      .then(enter)
      .catch((err) => {
        if (err.name === "AbortError") {
          return;
        }
        setError(linkPassword ? linkErrorMessage(err) : loadErrorMessage(err));
        setStatus("login");
      });

    return () => abortController.abort();
  }, [enter]);

  const handleLogin = (password) => {
    setError("");
    setStatus("submitting");
    weddingLogin("login", password)
      .then(enter)
      .catch((err) => {
        setError(loginErrorMessage(err));
        setStatus("login");
      });
  };

  if (status === "loading") {
    return <WeddingLoading />;
  }

  if (status === "authed" && content) {
    const pages = weddingPages.map((page) => ({ ...page, name: content.tabNames?.[page.segment] || page.name }));
    return (
      <>
        <WeddingNav pages={pages} />
        <Suspense fallback={<WeddingLoading />}>
          <Box sx={styles.pages}>
            <Routes>
              <Route element={<Outlet context={{ content }} />}>
                <Route index element={<WeddingHome />} />
                {pages.filter((page) => page.segment).map((page) => {
                  const View = weddingViews[page.segment];
                  return (
                    <Route
                      key={page.segment}
                      path={page.segment}
                      element={View ? <View /> : <WeddingSection title={page.name} segment={page.segment} />}
                    />
                  );
                })}
                <Route path="*" element={<Navigate to="/ellie" replace />} />
              </Route>
            </Routes>
          </Box>
        </Suspense>
      </>
    );
  }

  return (
    <Box sx={styles.root}>
      <Card raised className="large-card" sx={styles.card}>
        <CardMedia
          component="img"
          image={weddingCover}
          alt="Wedding cover photo"
          sx={styles.cover}
        />
        <CardHeader title="Ellie & Mark's Wedding" slotProps={titleSlotProps} sx={styles.coverTitle} />
        <Ornament />
        <CardContent>
          <Typography variant="body1" sx={styles.description}>
            Welcome! Please enter the password to continue. If you&#39;re stuck,
            reach out to one of us ❤️
          </Typography>
          <PasswordForm
            username="Wedding guest"
            submitting={status === "submitting"}
            error={error}
            onSubmit={handleLogin}
          />
        </CardContent>
      </Card>
    </Box>
  );
}

Wedding.propTypes = {
  onAuthenticated: PropTypes.func,
};
