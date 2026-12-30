import PropTypes from "prop-types";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Card,
  CardContent,
  CardHeader,
  CardMedia,
  Chip,
  Tooltip,
  useTheme,
} from "@mui/material";
import DateRangeIcon from "@mui/icons-material/DateRange";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import LikeButton from "../shared/LikeButton.jsx";
import whiteInDarkMode from "../shared/whiteInDarkMode.js";

const styles = {
  centered: {
    display: "flex",
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
  },
  logo: {
    width: "100%",
    margin: "16px 0",
  },
  tag: {
    margin: "4px",
  },
};

// The frame every card on the Work page shares.
export default function WorkCard({
  id,
  likeName,
  title,
  subheader,
  logo,
  darkModeLogo,
  whiteLogoInDarkMode,
  logoAlt,
  logoSx,
  dates,
  types = [],
  skills = [],
  centered,
  children,
}) {
  const isDarkTheme = useTheme().palette.mode === "dark";

  return (
    <Card raised id={id} className="large-card">
      <Accordion slotProps={{ transition: { unmountOnExit: true } }}>
        <AccordionSummary
          aria-label={title}
          aria-controls={`${id}-content`}
          id={`${id}-header`}
          expandIcon={
            <Tooltip title="expand / collapse card" arrow>
              <ExpandMoreIcon />
            </Tooltip>
          }
        >
          <Box sx={styles.centered}>
            <CardHeader
              className="card-header"
              title={title}
              subheader={subheader}
            />
            <CardMedia
              sx={[
                styles.logo,
                logoSx,
                whiteLogoInDarkMode && whiteInDarkMode,
              ]}
              image={isDarkTheme && darkModeLogo ? darkModeLogo : logo}
              title={logoAlt}
              alt={logoAlt}
              component="img"
            />
            <Box>
              <Chip sx={styles.tag} icon={<DateRangeIcon />} label={dates} />
              {types.map((type) => (
                <Chip sx={styles.tag} key={type} label={type} color="primary" />
              ))}
              {skills.map((skill) => (
                <Chip
                  sx={styles.tag}
                  key={skill}
                  label={skill}
                  variant="outlined"
                  color="secondary"
                />
              ))}
            </Box>
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <CardContent sx={centered ? styles.centered : null}>
            {children}
            <LikeButton likeType="card" likeName={likeName} />
          </CardContent>
        </AccordionDetails>
      </Accordion>
    </Card>
  );
}

WorkCard.propTypes = {
  id: PropTypes.string.isRequired,
  likeName: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  subheader: PropTypes.string.isRequired,
  logo: PropTypes.string.isRequired,
  darkModeLogo: PropTypes.string,
  whiteLogoInDarkMode: PropTypes.bool,
  logoAlt: PropTypes.string.isRequired,
  logoSx: PropTypes.object.isRequired,
  dates: PropTypes.string.isRequired,
  types: PropTypes.arrayOf(PropTypes.string),
  skills: PropTypes.arrayOf(PropTypes.string),
  centered: PropTypes.bool,
  children: PropTypes.node.isRequired,
};
