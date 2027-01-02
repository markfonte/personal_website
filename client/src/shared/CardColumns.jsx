import PropTypes from 'prop-types';
import { Box, GlobalStyles } from '@mui/material';

const styles = {
  columns: {
    display: 'flex',
    flexDirection: { xs: 'column', md: 'row' },
    gap: '24px',
    maxWidth: '1848px',
    margin: '0 auto',
    padding: '12px 12px 24px',
    '& .large-card': { scrollMarginTop: '12px' },
  },
  // On phones the two columns act as one, with the cards in their listed order.
  column: {
    display: { xs: 'contents', md: 'flex' },
    flex: '1 1 0',
    minWidth: 0,
    flexDirection: 'column',
    gap: '24px',
  },
};

// When something opens or closes, browsers hold the first visible card in the code in place.
// On phones that can be a card further down, which would push what was just opened off the screen.
const phonesDontAnchor = ({ breakpoints }) => ({
  [breakpoints.down('md')]: { html: { overflowAnchor: 'none' } },
});

// Each card stays in its column, so opening one only moves the cards below it.
export default function CardColumns({ cards, rightCards, isDarkTheme }) {
  const leftCards = cards.filter((card) => !rightCards.includes(card));

  return (
    <Box sx={styles.columns}>
      <GlobalStyles styles={phonesDontAnchor} />
      {[leftCards, rightCards].map((column, i) => (
        <Box key={i} sx={styles.column}>
          {column.map((Card) => (
            <Box key={cards.indexOf(Card)} sx={{ order: { xs: cards.indexOf(Card), md: 0 } }}>
              <Card isDarkTheme={isDarkTheme} />
            </Box>
          ))}
        </Box>
      ))}
    </Box>
  );
}

CardColumns.propTypes = {
  cards: PropTypes.arrayOf(PropTypes.elementType).isRequired,
  rightCards: PropTypes.arrayOf(PropTypes.elementType).isRequired,
  isDarkTheme: PropTypes.bool,
};
