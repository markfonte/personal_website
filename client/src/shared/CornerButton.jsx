import PropTypes from 'prop-types';
import { Box, ButtonBase, Tooltip } from '@mui/material';

const styles = {
  // Taller than the outline, so it's easy to tap.
  button: {
    height: '44px',
    padding: '0 4px',
    '&.Mui-focusVisible > *': { outline: '2px solid currentColor', outlineOffset: '2px' },
    '@media (hover: hover)': { '&:hover > *': { borderColor: 'currentColor' } },
  },
  outline: {
    position: 'relative',
    display: 'flex',
    padding: '2px',
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: '999px',
    backgroundColor: 'background.paper',
    transition: 'border-color 0.2s',
    '& svg': { width: '32px', height: '32px', padding: '6px' },
  },
};

export default function CornerButton({ tooltip, color, children, ...buttonProps }) {
  return (
    <Tooltip title={tooltip} arrow>
      <ButtonBase {...buttonProps} disableRipple sx={{ ...styles.button, color }}>
        <Box component="span" sx={styles.outline}>{children}</Box>
      </ButtonBase>
    </Tooltip>
  );
}

CornerButton.propTypes = {
  tooltip: PropTypes.string.isRequired,
  color: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};
