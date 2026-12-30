import { useEffect } from 'react';
import { Link } from 'react-router';
import { Box, Button, Typography } from '@mui/material';

const styles = {
  root: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
    padding: '32px 16px',
  },
};

export default function NotFound() {
  useEffect(() => {
    document.title = 'Page not found | Mark Fonte';
  }, []);

  return (
    <Box sx={styles.root}>
      <meta name="robots" content="noindex" />
      <Typography variant="h6" component="h2">
        Page not found
      </Typography>
      <Button component={Link} to="/" variant="contained" color="secondary">
        Go home
      </Button>
    </Box>
  );
}
