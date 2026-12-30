import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import './App.css';
import profilePicture from './static/photos/mark_circle.webp';
import weddingProfile from './static/photos/wedding_profile.webp';
import WorkPage from './work/Work.jsx';
import ContactPage from './contact/Contact.jsx';
import HomePage from './home/Home.jsx';
import WeddingLoading from './wedding/WeddingLoading.jsx';
const Wedding = lazy(() => import('./wedding/Wedding.jsx'));
const WeddingAdmin = lazy(() => import('./wedding/WeddingAdmin.jsx'));
import Footer from './footer/Footer.jsx';
import { BrowserRouter as Router, Route, Routes, Link, Navigate, useLocation, useNavigate } from 'react-router';
import { createTheme, StyledEngineProvider, ThemeProvider } from '@mui/material/styles';
import { AdminPanelSettings, ArrowBack, Home, Computer, Call, Wc, Logout } from '@mui/icons-material';
import {
  Typography,
  Tabs,
  Tab,
  CssBaseline,
  Box,
  ButtonBase,
  Tooltip,
  Snackbar,
} from '@mui/material';
import ScrollToTop from './shared/ScrollToTop.jsx';
import CornerButton from './shared/CornerButton.jsx';
import ThemeToggle from './shared/ThemeToggle.jsx';
import NotFound from './shared/NotFound.jsx';
import PageErrorBoundary from './shared/PageErrorBoundary.jsx';
import PropTypes from 'prop-types';

import { setCookie, getCookie } from './shared/util/Cookies.js';
import { isWeddingPath, weddingLoad, weddingPost } from './wedding/api.js';
import { forgetDraft } from './wedding/rsvpDraft.js';
import { weddingThemes } from './wedding/theme.js';

const baseRoutes = [
  { name: 'Home', path: '/', icon: <Home /> },
  { name: 'Work', path: '/work', icon: <Computer /> },
  { name: 'Contact', path: '/contact', icon: <Call /> },
];

// Opening the wedding pages is a full page load, so Google Analytics stays with the main site.
const weddingRoute = { name: 'Wedding', path: '/ellie', icon: <Wc /> };

function navIndex(pathname, routes) {
  return routes.findIndex((route) => {
    if (route.path === '/') {
      return pathname === '/' || pathname === '/home';
    }
    return pathname === route.path;
  });
}

function PrimaryNav({ showWedding, theme }) {
  const location = useLocation();
  if (isWeddingPath(location.pathname)) {
    return null;
  }
  const routes = showWedding ? [...baseRoutes, weddingRoute] : baseRoutes;
  const currentlySelected = navIndex(location.pathname, routes);

  return (
    <nav style={styles.primaryNav}>
      <Tabs
        value={currentlySelected === -1 ? false : currentlySelected}
        onChange={() => {}}
        indicatorColor="secondary"
      >
        {routes.map((route) => (
          <Tooltip key={route.name} title={'Navigate to ' + route.name} arrow>
            <Tab
              component={Link}
              to={route.path}
              reloadDocument={isWeddingPath(route.path)}
              label={route.name}
              sx={{
                '&.Mui-selected': {
                  color: theme.palette.secondary.main,
                  fontWeight: 'bold',
                },
              }}
              icon={route.icon}
            />
          </Tooltip>
        ))}
      </Tabs>
    </nav>
  );
}

function SiteTitle() {
  const { pathname } = useLocation();
  return (
    <Typography sx={styles.mainTitle} variant="h3" component="h1">
      {isWeddingPath(pathname) ? 'Ellie & Mark' : 'Mark Fonte'}
    </Typography>
  );
}

function ProfilePicture({ spinning, onClick }) {
  const { pathname } = useLocation();
  const wedding = isWeddingPath(pathname);
  return (
    <Tooltip title={spinning ? 'weeeeeeeeeee!!' : 'click me!'} arrow describeChild>
      <ButtonBase onClick={onClick} disableRipple sx={styles.profileButton}>
        <img
          src={wedding ? weddingProfile : profilePicture}
          style={spinning ? styles.profileLogoSpinning : styles.profileLogo}
          alt={wedding ? 'Ellie and Mark' : 'Mark Fonte'}
        />
      </ButtonBase>
    </Tooltip>
  );
}

ProfilePicture.propTypes = {
  spinning: PropTypes.bool.isRequired,
  onClick: PropTypes.func.isRequired,
};

function TopLeftControls({ isDarkTheme, onToggleTheme, weddingLoggedIn, isAdmin, onWeddingLogout }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [logoutFailed, setLogoutFailed] = useState(false);
  const onWedding = isWeddingPath(pathname);
  const onAdmin = pathname.startsWith('/ellie/admin');

  const logOut = () => {
    weddingPost('logout', {})
      .then((response) => {
        if (!response.ok) {
          throw new Error('failed');
        }
        onWeddingLogout();
        navigate('/ellie');
      })
      .catch(() => setLogoutFailed(true));
  };

  return (
    <Box sx={styles.topLeftControls}>
      <ThemeToggle isDarkTheme={isDarkTheme} onToggle={onToggleTheme} />
      {onAdmin || (onWedding && isAdmin) ? (
        <CornerButton
          component={Link}
          to={onAdmin ? '/ellie' : '/ellie/admin'}
          tooltip={onAdmin ? 'Back to wedding website' : 'Admin'}
          color="primary.main"
        >
          {onAdmin ? <ArrowBack /> : <AdminPanelSettings />}
        </CornerButton>
      ) : null}
      {onWedding && (weddingLoggedIn || isAdmin) ? (
        <CornerButton tooltip="Log out" color="error.main" onClick={logOut}>
          <Logout />
        </CornerButton>
      ) : null}
      <Snackbar
        open={logoutFailed}
        autoHideDuration={6000}
        onClose={() => setLogoutFailed(false)}
        message="Something went wrong, so you might still be logged in. Try again."
      />
    </Box>
  );
}

TopLeftControls.propTypes = {
  isDarkTheme: PropTypes.bool.isRequired,
  onToggleTheme: PropTypes.func.isRequired,
  weddingLoggedIn: PropTypes.bool.isRequired,
  isAdmin: PropTypes.bool.isRequired,
  onWeddingLogout: PropTypes.func.isRequired,
};

PrimaryNav.propTypes = {
  showWedding: PropTypes.bool.isRequired,
  theme: PropTypes.object.isRequired,
};

// The wedding pages have their own look, in the same light or dark mode as the rest of the site.
function PageTheme({ siteTheme, isDarkTheme, children }) {
  const wedding = isWeddingPath(useLocation().pathname);
  const theme = wedding ? weddingThemes[isDarkTheme ? 'dark' : 'light'] : siteTheme;

  // Some phones color the bar around the page with this.
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]').content = theme.palette.background.default;
  }, [theme]);

  return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
}

PageTheme.propTypes = {
  siteTheme: PropTypes.object.isRequired,
  isDarkTheme: PropTypes.bool.isRequired,
  children: PropTypes.node.isRequired,
};

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    secondary: {
      main: '#FFCb05',    // maize
    },
    background: {
      default: '#091929', // dark blue
      paper: '#2A2A2A',   // dark gray
    },
  },
  typography: {
    button: {
      textTransform: 'none',
    },
  },
});

const lightTheme = createTheme({
  palette: {
    mode: 'light',
    divider: 'rgba(0, 0, 0, 0.26)',
    text: {
      primary: 'rgba(0, 0, 0, 1.00)',
      secondary: 'rgba(0, 0, 0, 0.70)',
      disabled: 'rgba(0, 0, 0, 0.54)',
    },
    primary: {
      main: '#00274C', // blue
    },
    secondary: {
      main: '#B92C00',
    },
    background: {
      default: '#D7E5F0',
      paper: '#F6F6F6',
    },
    action: {
      active: 'rgba(0, 0, 0, 0.70)',
      hover: 'rgba(0, 0, 0, 0.08)',
      selected: 'rgba(0, 0, 0, 0.12)',
      disabled: 'rgba(0, 0, 0, 0.38)',
      disabledBackground: 'rgba(0, 0, 0, 0.26)',
    },
  },
  typography: {
    button: {
      textTransform: 'none',
    },
  },
});

const profileLogo = {
  height: '100px',
  width: '100px',
  borderRadius: '50%',
  objectFit: 'cover',
};

const styles = {
  root: {
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    position: 'relative',
    padding: '4px',
    paddingTop: '28px',
    margin: 'auto',
  },
  profileButton: {
    alignSelf: 'center',
    zIndex: 2,
    borderRadius: '50%',
    '&.Mui-focusVisible': { outline: '3px solid', outlineOffset: '2px' },
  },
  profileLogo,
  profileLogoSpinning: {
    ...profileLogo,
    animation: `react-logo-spin infinite 1s ease-in-out`,
  },
  primaryNav: {
    textAlign: 'center',
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '12px',
  },
  /* credit: https://travis-ci.org/account/preferences */
  headerRoot: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: '-100',
    display: 'block',
    height: '112px',
    width: '100%',
    background: 'linear-gradient(to bottom, #e2453c90 0, #e2453c90 16%,' +
      '#e07e3990 16%, #e07e3990 32%, #e5d66790 32%, #e5d66790 48%, #51b95b90 48%,' +
      '#51b95b90 66%, #1e72b790 66%, #1e72b790 86%, #6f5ba790 86%) no-repeat',
  },
  footerRoot: {
    bottom: 0,
    left: 0,
    right: 0,
    height: '20px',
    width: '100%',
    background: 'linear-gradient(to bottom, #e2453c90 0, #e2453c90 16%,' +
      '#e07e3990 16%, #e07e3990 32%, #e5d66790 32%, #e5d66790 48%, #51b95b90 48%,' +
      '#51b95b90 66%, #1e72b790 66%, #1e72b790 86%, #6f5ba790 86%) no-repeat',
  },
  mainTitle: {
    margin: '4px',
  },
  topLeftControls: {
    position: 'absolute',
    top: '4px',
    left: '4px',
    zIndex: 3,
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    // On phones a third button goes below the others, clear of the picture.
    maxWidth: { xs: '132px', sm: 'none' },
  },
};

// Sends /wedding, and addresses typed with capitals, to the page they mean. Keeps the part after the #,
// where an invitation link carries the password.
function WeddingRoute({ children }) {
  const { pathname, search, hash } = useLocation();
  const address = pathname.toLowerCase().replace(/^\/wedding/, '/ellie');
  return address === pathname ? children : <Navigate to={{ pathname: address, search, hash }} replace />;
}

WeddingRoute.propTypes = {
  children: PropTypes.node,
};

export default function App() {
  const [theme, setTheme] = useState(() => (getCookie('app_theme') === 'dark_theme' ? darkTheme : lightTheme));
  const [rainbow] = useState(() => getCookie('rainbow') === 'true');
  const [showWedding, setShowWedding] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [weddingSession, setWeddingSession] = useState(0);
  const [logoSpinning, setLogoSpinning] = useState(false);

  const toggleTheme = () => {
    if (theme === lightTheme) {
      setTheme(darkTheme);
      setCookie('app_theme', 'dark_theme', 1000);
    } else {
      setTheme(lightTheme);
      setCookie('app_theme', 'light_theme', 1000);
    }
  }

  const profilePictureClicked = () => {
    setLogoSpinning(!logoSpinning);
  }

  const handleWeddingLogin = useCallback(({ admin }) => {
    setShowWedding(true);
    setIsAdmin(admin);
  }, []);

  const handleAdminLogin = useCallback(() => {
    setIsAdmin(true);
  }, []);

  // A new key makes the wedding pages start over, forgetting everything the guest loaded.
  const forgetWeddingLogin = () => {
    forgetDraft();
    setShowWedding(false);
    setIsAdmin(false);
    setWeddingSession(weddingSession + 1);
  };

  useEffect(() => {
    // The wedding pages find out for themselves when they load.
    if (isWeddingPath(window.location.pathname)) {
      return undefined;
    }
    const abortController = new window.AbortController();
    weddingLoad('session', abortController.signal)
      .then((data) => setShowWedding(data.loggedIn))
      .catch((error) => {
        if (error.name === 'AbortError' || error.name === 'TypeError') {
          return;
        }
        console.error(error);
      });

    return () => abortController.abort();
  }, []);

  return (
    <StyledEngineProvider injectFirst>
      <Router>
        <PageTheme siteTheme={theme} isDarkTheme={theme === darkTheme}>
          <CssBaseline />
          <Box sx={styles.root}>
            {rainbow ? <header style={styles.headerRoot} /> : null}
            <TopLeftControls
              isDarkTheme={theme === darkTheme}
              onToggleTheme={toggleTheme}
              weddingLoggedIn={showWedding}
              isAdmin={isAdmin}
              onWeddingLogout={forgetWeddingLogin}
            />
            <ProfilePicture spinning={logoSpinning} onClick={profilePictureClicked} />
            <SiteTitle />
            <PrimaryNav showWedding={showWedding} theme={theme} />

            <PageErrorBoundary>
              <Routes>
                <Route path="/" element={<HomePage isDarkTheme={theme === darkTheme} />} />
                <Route path="home" element={<HomePage isDarkTheme={theme === darkTheme} />} />
                <Route path="work" element={<WorkPage isDarkTheme={theme === darkTheme} />} />
                <Route path="contact" element={<ContactPage />} />
                <Route path="wedding/*" element={<WeddingRoute />} />
                <Route
                  path="ellie/admin"
                  element={
                    <WeddingRoute>
                      <Suspense fallback={<WeddingLoading />}>
                        <WeddingAdmin onAuthenticated={handleAdminLogin} />
                      </Suspense>
                    </WeddingRoute>
                  }
                />
                <Route
                  path="ellie/*"
                  element={
                    <WeddingRoute>
                      <Suspense fallback={<WeddingLoading />}>
                        <Wedding key={weddingSession} onAuthenticated={handleWeddingLogin} />
                      </Suspense>
                    </WeddingRoute>
                  }
                />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </PageErrorBoundary>
            <ScrollToTop />
            <Footer isDarkTheme={theme === darkTheme} />
          </Box>
          {rainbow ? <footer style={styles.footerRoot} /> : null}
        </PageTheme>
      </Router>
    </StyledEngineProvider>
  );
};
