import TicTacToeGame from './TicTacToeGame.jsx';
import {
  Card,
  CardContent,
  CardHeader,
  CardActions,
} from '@mui/material';
import LikeButton from '../shared/LikeButton.jsx';

const styles = {
  cardContent: {
    padding: '0px',
  },
};

export default function TicTacToeCard() {
  return (
    <Card raised id="tic_tac_toe_card" className="large-card" sx={{ paddingTop: '16px' }} >
      <CardHeader
        className="card-header"
        title="Tic Tac Toe"
        subheader="" />
      <CardContent sx={styles.cardContent}>
        <TicTacToeGame />
      </CardContent>
      <hr />
      <CardActions sx={{ justifyContent: 'flex-end' }}>
        <LikeButton likeType='card' likeName='tic_tac_toe_card' />
      </CardActions>
    </Card>
  );
};