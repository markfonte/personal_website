import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import { Typography, Card, Tooltip, IconButton, Box } from '@mui/material';
import TapVibration from './TapVibration.jsx';
import { deleteCookie, setCookie, getCookie } from './util/Cookies.js';

const HEARTBEAT = [25, 90, 45];

const styles = {
  root: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    margin: '12px',
  },
  likeButtonWrapper: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
  },
  captionRoot: {
    marginRight: '16px',
  },
  captionText: {
    margin: '0px',
  },
};

function postLike(route, likeName, signal) {
  return fetch(import.meta.env.VITE_API_URL + route, {
    method: 'post',
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ page: likeName }),
    signal,
  });
}

function logError(error) {
  if (error.name !== 'AbortError' && error.name !== 'TypeError') {
    console.error(error);
  }
}

export default function LikeButton({ likeName }) {
  const [liked, setLiked] = useState(() => getCookie(likeName) === 'liked');
  const [numLikes, setNumLikes] = useState(0);

  const fetchNumLikes = (signal) =>
    postLike('like/get', likeName, signal)
      .then((response) => response.json())
      .then((data) => setNumLikes(data[0]['numlikes']))
      .catch(logError);

  useEffect(() => {
    const abortController = new window.AbortController();
    fetchNumLikes(abortController.signal);

    return () => abortController.abort();
  }, []);

  const toggleLike = () => {
    postLike(liked ? 'like/unlike' : 'like', likeName)
      .then(() => fetchNumLikes())
      .catch(logError);
    if (liked) {
      deleteCookie(likeName, 'liked');
    } else {
      setCookie(likeName, 'liked', 1000);
    }
    setLiked(!liked);
  };

  const Icon = liked ? FavoriteIcon : FavoriteBorderIcon;

  return (
    <Box sx={styles.root}>
      <Card sx={styles.likeButtonWrapper}>
        <Tooltip title={liked ? 'Click to unlike page' : 'Click to like page'} arrow onClick={toggleLike}>
          <IconButton size="medium">
            <Icon color={liked ? 'error' : 'inherit'} fontSize="inherit" />
            <TapVibration pattern={liked ? undefined : HEARTBEAT} />
          </IconButton>
        </Tooltip>
        <Box sx={styles.captionRoot}>
          <Typography variant="caption" size="small" color="inherit" sx={styles.captionText}>
            {numLikes} {numLikes === 1 ? 'like' : 'likes'}
          </Typography>
        </Box>
      </Card>
    </Box>
  );
};

LikeButton.propTypes = {
  likeName: PropTypes.string.isRequired,
};
