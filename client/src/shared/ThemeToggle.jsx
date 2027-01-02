import PropTypes from 'prop-types';
import { Box } from '@mui/material';
import { DarkModeOutlined, LightModeOutlined } from '@mui/icons-material';
import CornerButton from './CornerButton.jsx';
import TapVibration from './TapVibration.jsx';

const styles = {
  thumb: {
    position: 'absolute',
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: 'primary.main',
    transition: 'transform 0.25s ease',
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  },
  // Positioned, so the icons stay above the thumb.
  icon: { position: 'relative', color: 'text.secondary' },
  iconInUse: { position: 'relative', color: 'primary.contrastText' },
};

export default function ThemeToggle({ isDarkTheme, onToggle }) {
  return (
    <CornerButton
      tooltip={isDarkTheme ? 'Switch to light mode' : 'Switch to dark mode'}
      color="primary.main"
      onClick={onToggle}
      role="switch"
      aria-checked={isDarkTheme}
      aria-label="Dark mode"
    >
      <Box component="span" sx={styles.thumb} style={{ transform: `translateX(${isDarkTheme ? '100%' : 0})` }} />
      <LightModeOutlined sx={isDarkTheme ? styles.icon : styles.iconInUse} />
      <DarkModeOutlined sx={isDarkTheme ? styles.iconInUse : styles.icon} />
      <TapVibration />
    </CornerButton>
  );
}

ThemeToggle.propTypes = {
  isDarkTheme: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
};
