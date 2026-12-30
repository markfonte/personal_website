import PropTypes from "prop-types";
import { Link, Typography } from "@mui/material";

const styles = {
  notMe: {
    padding: "4px",
    verticalAlign: "baseline",
    whiteSpace: "nowrap",
  },
};

export default function Greeting({ onNotMe, children, ...props }) {
  return (
    <Typography component="p" {...props}>
      {children}{" "}
      <Link
        component="button"
        type="button"
        variant="body2"
        color="text.secondary"
        onClick={onNotMe}
        sx={styles.notMe}
      >
        Not you?
      </Link>
    </Typography>
  );
}

Greeting.propTypes = {
  onNotMe: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
};
