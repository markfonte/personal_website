import PropTypes from 'prop-types';
import { Box, Card } from '@mui/material';
import LikeButton from './LikeButton.jsx';

const styles = {
  root: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
  }
}

const InteractionCard = ({ likeName }) => {
  return (
    <Box sx={styles.root}>
      <Card raised id="interaction_card" className="small-card">
        <LikeButton likeType="page" likeName={likeName} />
      </Card>
    </Box>
  );
};

InteractionCard.propTypes = {
  likeName: PropTypes.string.isRequired,
};

export default InteractionCard;
