import PropTypes from "prop-types";
import { Link } from "react-router";
import { Button } from "@mui/material";

// Starts the next page at the top. Otherwise it would open as far down as this one was scrolled.
export default function PageButton({ to, variant = "outlined", children }) {
  return (
    <Button component={Link} to={to} variant={variant} color="secondary" onClick={() => window.scrollTo(0, 0)}>
      {children}
    </Button>
  );
}

PageButton.propTypes = {
  to: PropTypes.string.isRequired,
  variant: PropTypes.string,
  children: PropTypes.node.isRequired,
};
