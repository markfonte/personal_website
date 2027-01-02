import { createContext, useContext } from "react";
import PropTypes from "prop-types";
import { Box, ButtonBase } from "@mui/material";
import { photoShape } from "../shared/PhotoViewer.jsx";

const TALLEST = 280;

const styles = {
  row: {
    display: "flex",
    gap: "8px",
  },
  picture: {
    minWidth: 0,
    borderRadius: "6px",
    overflow: "hidden",
    "&.Mui-focusVisible": { outline: "3px solid", outlineColor: "secondary.main", outlineOffset: "2px" },
  },
  image: {
    display: "block",
    width: "100%",
    height: "100%",
  },
};

// Opens one of a job's pictures full screen.
export const OpenPicture = createContext(null);

export const picture = (src, width, height, alt) => ({ src, small: src, width, height, alt, maxWidth: width });

// Pictures next to each other at the same height, however wide each one is.
export default function Pictures({ pictures }) {
  const open = useContext(OpenPicture);
  const shapes = pictures.map(({ width, height }) => width / height);
  const maxWidth = shapes.reduce((sum, shape) => sum + shape) * TALLEST + "px";
  return (
    <Box sx={styles.row} style={{ maxWidth }}>
      {pictures.map((shown, i) => (
        <ButtonBase
          key={shown.src}
          aria-label={`Open picture: ${shown.alt}`}
          onClick={() => open(shown)}
          sx={styles.picture}
          style={{ flex: `${shapes[i]} 1 0`, aspectRatio: shapes[i] }}
        >
          <img src={shown.small} alt="" loading="lazy" style={styles.image} />
        </ButtonBase>
      ))}
    </Box>
  );
}

Pictures.propTypes = {
  pictures: PropTypes.arrayOf(photoShape).isRequired,
};
