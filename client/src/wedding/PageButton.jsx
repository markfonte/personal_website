import PropTypes from "prop-types";
import { Link as RouterLink } from "react-router";
import { Button, Link } from "@mui/material";

// Starts the next page at the top. Otherwise it would open as far down as this one was scrolled.
export const toTop = () => window.scrollTo(0, 0);

export default function PageButton({ to, variant = "outlined", color = "secondary", children }) {
  return (
    <Button component={RouterLink} to={to} variant={variant} color={color} onClick={toTop}>
      {children}
    </Button>
  );
}

PageButton.propTypes = {
  to: PropTypes.string.isRequired,
  variant: PropTypes.string,
  color: PropTypes.string,
  children: PropTypes.node.isRequired,
};

// For a link inside a sentence.
export function PageLink({ to, children }) {
  return <Link component={RouterLink} to={to} color="secondary" onClick={toTop}>{children}</Link>;
}

PageLink.propTypes = {
  to: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};
