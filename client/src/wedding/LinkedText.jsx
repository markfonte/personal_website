import PropTypes from "prop-types";
import { PageLink } from "./PageButton.jsx";
import { splitLinks } from "./textLinks.js";

export default function LinkedText({ children }) {
  return splitLinks(children).map(({ text, url }, index) => (
    url ? <PageLink key={index} to={url}>{text}</PageLink> : text
  ));
}

LinkedText.propTypes = {
  children: PropTypes.string,
};
