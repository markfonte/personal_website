import { Fragment, Suspense, lazy, useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Navigate, Outlet, Route, Routes, useNavigate, useOutletContext } from "react-router";
import {
  Alert,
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
  Snackbar,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import { keyframes } from "@emotion/react";
import { readResponse, weddingLoad, weddingLogin, weddingPhotoUrl, weddingPost } from "./api.js";
import { coverPhoto } from "./coverPhoto.js";
import LinkedText from "./LinkedText.jsx";
import WeddingLoading from "./WeddingLoading.jsx";
import WeddingNav from "./WeddingNav.jsx";
import { weddingPages } from "./pages.js";
import Ornament from "./Ornament.jsx";
import PageButton from "./PageButton.jsx";
import PhotoWall from "./PhotoWall.jsx";
import { shuffled } from "./photoColumns.js";
import { forgetDraft, loadDraft } from "./rsvpDraft.js";
import { askedEvents, isAnswered } from "./rsvpEvents.js";
import { draftToOpen } from "./rsvpSteps.js";
import { isUpcoming, privateEvents } from "./schedule.js";
import { joinLastWords } from "./textLinks.js";
import WeddingStory from "./WeddingStory.jsx";

const weddingViews = {
  rsvp: lazy(() => import("./WeddingRsvp.jsx")),
  schedule: lazy(() => import("./WeddingSchedule.jsx")),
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
  homeText: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
  },
  message: {
    maxWidth: "68ch",
    marginTop: "8px",
    lineHeight: 1.7,
    whiteSpace: "pre-line",
    textWrap: "pretty",
  },
  notMe: {
    padding: "4px",
    verticalAlign: "baseline",
    whiteSpace: "nowrap",
  },
  greeting: {
    fontSize: { xs: "1.6rem", sm: "1.9rem" },
    textWrap: "balance",
  },
  invitation: {
    marginTop: "8px",
    padding: "14px 24px 20px",
    border: 1,
    borderColor: ({ palette }) => alpha(palette.gold.main, 0.35),
    borderRadius: "12px",
    backgroundColor: "gold.tint",
  },
  invitedTo: {
    // The grid gives them one width where they stack.
    display: { xs: "grid", sm: "flex" },
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "8px",
    marginTop: "10px",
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
    return "Incorrect password.";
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

function usePageTitle(page) {
  useEffect(() => {
    document.title = page ? `${page} | Ellie & Mark` : "Ellie & Mark";
  }, [page]);
}

export function Greeting({ onNotMe, children, ...props }) {
  return (
    <Typography component="p" {...props}>
      {children}{" "}
      <Link
        component="button"
        type="button"
        variant="body2"
        color="text.secondary"
        onClick={onNotMe}
        sx={styles.notMe}
      >
        Not you?
      </Link>
    </Typography>
  );
}

Greeting.propTypes = {
  onNotMe: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
};

// Whether the RSVP page would open the guest's own finished RSVP.
function hasOwnRsvp(content, guest) {
  if (!guest) {
    return false;
  }
  const { party } = guest;
  const draft = draftToOpen(loadDraft(), guest);
  return askedEvents(content, party).every((event) => isAnswered(event, party.guests))
    && (!draft || draft.form.party.id === party.id);
}

function homePhotos(photos) {
  return [
    coverPhoto,
    ...(Array.isArray(photos) ? photos : []).map(({ file, small = file, width = 4, height = 3, caption }) => ({
      src: weddingPhotoUrl(file),
      small: weddingPhotoUrl(small),
      width,
      height,
      alt: caption || "Ellie and Mark",
    })),
  ];
}

function WeddingHome() {
  const { content, guest, forgetGuest } = useOutletContext();
  const navigate = useNavigate();
  const home = content.home || {};
  const events = privateEvents(content);
  const upcoming = events.filter(isUpcoming);
  // A new order each time, so guests who come back see different photos first.
  const [photos] = useState(() => shuffled(homePhotos(content.photos)));
  usePageTitle();

  const notMe = () => forgetGuest().then((forgotten) => {
    if (forgotten) {
      window.scrollTo(0, 0);
      navigate("/ellie/rsvp");
    }
  });

  return (
    <Box component="main" sx={styles.page}>
      <Card raised className="large-card" sx={styles.pageCard}>
        {photos.length > 1 ? (
          <PhotoWall label="Photos of Ellie and Mark" photos={photos} />
        ) : (
          <CardMedia component="img" image={coverPhoto.src} alt={coverPhoto.alt} sx={styles.cover} />
        )}
        <CardHeader
          title={home.date || "Coming soon."}
          subheader={home.location}
          slotProps={titleSlotProps}
          sx={styles.coverTitle}
        />
        <Ornament family={events.length > 0} />
        <CardContent sx={styles.homeText}>
          {guest ? (
            <Greeting variant="h4" onNotMe={notMe} sx={styles.greeting}>Welcome back, {guest.name}!</Greeting>
          ) : null}
          {content.rsvpOpen ? (
            <PageButton to="/ellie/rsvp" variant="contained">
              {hasOwnRsvp(content, guest) ? "Your RSVP" : "RSVP"}
            </PageButton>
          ) : null}
          {upcoming.length > 0 ? (
            <Box sx={styles.invitation}>
              <Typography>You&#39;re also invited to our</Typography>
              <Box sx={styles.invitedTo}>
                {upcoming.map(({ id, title }) => (
                  <PageButton key={title} to={id ? `/ellie/schedule?open=${id}` : "/ellie/schedule"} color="gold">
                    {title}
                  </PageButton>
                ))}
              </Box>
            </Box>
          ) : null}
          {home.message ? (
            <Typography sx={styles.message}><LinkedText>{joinLastWords(home.message)}</LinkedText></Typography>
          ) : null}
          {home.story ? <WeddingStory {...home.story} /> : null}
        </CardContent>
      </Card>
    </Box>
  );
}

function WeddingEntry({ entry }) {
  return (
    <Box sx={styles.entry}>
      {entry.title ? <Typography variant="h6" component="h3">{entry.title}</Typography> : null}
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
    title: PropTypes.string,
    subtitle: PropTypes.string,
    address: PropTypes.string,
    details: PropTypes.string,
    link: PropTypes.shape({
      label: PropTypes.string,
      url: PropTypes.string,
    }),
  }).isRequired,
};

export function WeddingPage({ title, children }) {
  // The admin page has no guest content.
  const family = privateEvents(useOutletContext()?.content).length > 0;
  usePageTitle(title);
  return (
    <Box component="main" sx={styles.page}>
      <Card raised className="large-card" sx={styles.sectionCard}>
        <CardHeader className="card-header" title={title} slotProps={titleSlotProps} />
        <Ornament family={family} />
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
  return (
    <WeddingPage title={title}>
      {entries.length > 0 ? (
        entries.map((entry, index) => (
          <Fragment key={index}>
            {index > 0 ? <Divider sx={styles.divider} /> : null}
            <WeddingEntry entry={entry} />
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
          // Showing the password makes this a normal text field, where phones add capitals and corrections.
          htmlInput: { autoCapitalize: "none", autoCorrect: "off", spellCheck: false },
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
  const [guest, setGuest] = useState(null);
  const [forgetFailed, setForgetFailed] = useState(false);
  usePageTitle();

  const enter = useCallback((data) => {
    // Takes a link's password out of the address bar, so it isn't bookmarked or shared from there.
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    setContent(data);
    setGuest(data.guest);
    setStatus("authed");
    onAuthenticated();
  }, [onAuthenticated]);

  useEffect(() => {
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
    return (
      <>
        <WeddingNav />
        <Suspense fallback={<WeddingLoading />}>
          <Box sx={styles.pages}>
            <Routes>
              <Route element={<Outlet context={{ content, guest, setGuest, forgetGuest }} />}>
                <Route index element={<WeddingHome />} />
                {weddingPages.filter((page) => page.segment).map((page) => {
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
        <Snackbar
          open={forgetFailed}
          autoHideDuration={6000}
          onClose={() => setForgetFailed(false)}
          message="Something went wrong, so your name might still be remembered. Try again."
        />
      </>
    );
  }

  return (
    <Box component="main" sx={styles.root}>
      <Card raised className="large-card" sx={styles.card}>
        <CardMedia component="img" image={coverPhoto.src} alt={coverPhoto.alt} sx={styles.cover} />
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
