import PropTypes from "prop-types";
import { Box, Typography } from "@mui/material";
import LikeButton from "./LikeButton.jsx";

const styles = {
  root: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
};

export default function PageLike({ likeName }) {
  return (
    <Box sx={styles.root}>
      <Typography variant="body2">Like this page</Typography>
      <LikeButton likeType="page" likeName={likeName} />
    </Box>
  );
}

PageLike.propTypes = {
  likeName: PropTypes.string.isRequired,
};
