import { Box, CircularProgress } from '@mui/material';

// As tall as the screen, so the footer doesn't show up first and then jump down.
export default function CardLoader() {
  return (
    <Box sx={{ minHeight: '100vh' }}>
      <CircularProgress color="secondary" />
    </Box>
  );
}
