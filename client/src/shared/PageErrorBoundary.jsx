import { Component } from 'react';
import PropTypes from 'prop-types';
import { useLocation } from 'react-router';
import { Box, Button, Typography } from '@mui/material';
import { keyframes } from '@emotion/react';

const appear = keyframes`
  from { visibility: hidden; }
`;

const styles = {
  root: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
    padding: '32px 16px',
    // Shows up late, because Safari also reports an error for a moment when someone leaves a page early.
    animation: `${appear} 2s step-end`,
  },
};

class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(previous) {
    if (this.state.failed && previous.pathname !== this.props.pathname) {
      this.setState({ failed: false });
    }
  }

  render() {
    if (!this.state.failed) {
      return this.props.children;
    }
    return (
      <Box sx={styles.root} role="alert">
        <Typography variant="body1">Something went wrong loading this page.</Typography>
        <Button variant="contained" color="secondary" onClick={() => window.location.reload()}>
          Reload
        </Button>
      </Box>
    );
  }
}

ErrorBoundary.propTypes = {
  pathname: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

// Without this, one page that fails to load blanks the whole site.
export default function PageErrorBoundary({ children }) {
  const { pathname } = useLocation();
  return <ErrorBoundary pathname={pathname}>{children}</ErrorBoundary>;
}

PageErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
};
