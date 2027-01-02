import PropTypes from "prop-types";
import { Box, Button, Card, CardHeader, IconButton, Tooltip } from "@mui/material";
import EmailOutlined from "@mui/icons-material/EmailOutlined";
import githubLogoDark from "../static/logos/github_logo_dark.svg";
import githubLogoLight from "../static/logos/github_logo_light.svg";
import instagramLogo from "../static/logos/instagram_logo.svg";
import linkedinLogo from "../static/logos/linkedin_logo.svg";
import xLogoDark from "../static/logos/x_logo_dark.svg";
import xLogoLight from "../static/logos/x_logo_light.svg";
import { ContactArt } from "./cardArt.jsx";

const email = "mark@fonte.com";

const profiles = [
  { name: "X", link: "https://x.com/markfonte", logo: xLogoDark, darkModeLogo: xLogoLight },
  { name: "LinkedIn", link: "https://linkedin.com/in/mark-fonte/", logo: linkedinLogo },
  { name: "GitHub", link: "https://github.com/markfonte", logo: githubLogoDark, darkModeLogo: githubLogoLight },
  { name: "Instagram", link: "https://www.instagram.com/mark_fonte21/", logo: instagramLogo },
];

const styles = {
  links: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px 24px",
    padding: "16px 12px 20px",
  },
  logo: {
    width: "32px",
  },
};

export default function ContactCard({ isDarkTheme }) {
  return (
    <Card raised id="contact_card" className="large-card">
      <CardHeader
        className="card-header"
        title={<>Let&#39;s get in touch <ContactArt /></>}
        subheader="My inbox is always open!"
        sx={{ marginTop: "16px" }}
      />
      <Box sx={styles.links}>
        <Button variant="outlined" startIcon={<EmailOutlined />} href={`mailto:${email}`}>
          {email}
        </Button>
        <Box>
          {profiles.map(({ name, link, logo, darkModeLogo = logo }) => (
            <Tooltip key={name} title={`see my ${name}`} arrow>
              <IconButton href={link}>
                <img src={isDarkTheme ? darkModeLogo : logo} alt={name} style={styles.logo} />
              </IconButton>
            </Tooltip>
          ))}
        </Box>
      </Box>
    </Card>
  );
}

ContactCard.propTypes = {
  isDarkTheme: PropTypes.bool.isRequired,
};
