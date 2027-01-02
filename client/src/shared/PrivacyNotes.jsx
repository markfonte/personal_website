import PropTypes from "prop-types";
import { Link } from "@mui/material";

const PRIVACY_URL = "https://www.spotify.com/legal/privacy-policy/";

export default function PrivacyNotes({ privacy, cookies, contact }) {
  return (
    <>
      <div>
        <strong>Privacy.</strong> {privacy}
      </div>
      <div>
        <strong>Cookies.</strong> {cookies}{" "}
        <Link color="inherit" href={PRIVACY_URL} target="_blank" rel="noopener">
          Spotify&#39;s privacy policy
        </Link>{" "}
        explains how. You can block or delete cookies in your browser&#39;s settings.
      </div>
      <div>Questions about your information? {contact}</div>
    </>
  );
}

PrivacyNotes.propTypes = {
  privacy: PropTypes.node.isRequired,
  cookies: PropTypes.string.isRequired,
  contact: PropTypes.node.isRequired,
};
