import {
  Typography,
  Card,
  CardMedia,
  CardContent,
  CardHeader,
  Link,
  Tooltip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  Box,
} from "@mui/material";
import DateRangeIcon from "@mui/icons-material/DateRange";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import PropTypes from "prop-types";
import LikeButton from "../shared/LikeButton";

const universityOfMichiganLink = `https://umich.edu/`;
const courses = [
  {
    subject: "EECS 482",
    name: "Introduction to Operating Systems",
  },
  {
    subject: "EECS 485",
    name: "Web Systems",
  },
  {
    subject: "EECS 490",
    name: "Programming Languages",
  },
  {
    subject: "EECS 493",
    name: "User Interface Development",
  },
  {
    subject: "EECS 441",
    name: "Mobile App Development for Entrepreneurs",
  },
  {
    subject: "EECS 481",
    name: "Software Engineering",
  },
  {
    subject: "EECS 388",
    name: "Introduction to Computer Security",
  },
  {
    subject: "EECS 376",
    name: "Foundations of Computer Science",
  },
  {
    subject: "EECS 370",
    name: "Introduction to Computer Organization",
  },
  {
    subject: "EECS 281",
    name: "Data Structures and Algorithms",
  },
  {
    subject: "EECS 280",
    name: "Programming and Introductory Data Structures",
  },
  {
    subject: "EECS 203",
    name: "Discrete Math",
  },
  {
    subject: "EECS 496",
    name: "Major Design Experience-Professionalism",
  },
  {
    subject: "Math 214",
    name: "Applied Linear Algebra",
  },
  {
    subject: "Math 425",
    name: "Introduction to Probability",
  },
  {
    subject: "Math 215",
    name: "Calculus III",
  },
  {
    subject: "Entrepreneurship 411",
    name: "Entrepreneurship Practicum",
  },
  {
    subject: "ALA 256",
    name: `Innovator's Toolkit`,
  },
  {
    subject: "Physics 240",
    name: "Electricity and Magnetism",
  },
  {
    subject: "Physics 140",
    name: "Mechanics",
  },
  {
    subject: "Engineering 100",
    name: "Wireless Communication Design",
  },
];

const tags = [
  {
    label: "September 2016 → May 2020",
    color: "default",
    variant: "default",
    icon: <DateRangeIcon />,
  },
];

const styles = {
  universityOfMichiganLogo: {
    width: "100%",
    aspectRatio: "214 / 42.6",
    maxWidth: "500px",
    marginBottom: "16px",
    marginTop: "16px",
    marginLeft: "0px",
    marginRight: "0px",
  },
  tags: {
    margin: "4px",
  },
  expansionHeaderContainer: {
    display: "flex",
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
  },
  cardContent: {
    display: "flex",
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
  },
};

export default function CompletedCourseworkCard({ isDarkTheme }) {
  return (
    <Card raised id="completed_coursework_card" className="large-card">
      <Accordion slotProps={{ transition: { unmountOnExit: true } }}>
        <AccordionSummary
          aria-label="Michigan"
          aria-controls="michigan-content"
          id="michigan-header"
          expandIcon={
            <Tooltip title="expand / collapse card" arrow>
              <ExpandMoreIcon />
            </Tooltip>
          }
        >
          <Box sx={styles.expansionHeaderContainer}>
            <CardHeader
              className="card-header"
              title="University of Michigan"
              subheader="Graduated May 2020 · Bachelor's of Computer Science in Engineering · Minor in Entrepreneurship"
            />
            <CardMedia
              sx={styles.universityOfMichiganLogo}
              image={
                isDarkTheme
                  ? "/media/university_of_michigan_logo_light.svg"
                  : "/media/university_of_michigan_logo.svg"
              }
              title="University of Michigan banner logo"
              alt="University of Michigan banner logo"
              component="img"
            />
            <Box>
              {tags.map((tag) => (
                <Chip
                  sx={styles.tags}
                  key={tag.label}
                  icon={tag.icon ? tag.icon : null}
                  label={tag.label}
                  variant={tag.variant ? tag.variant : "outlined"}
                  color={tag.color ? tag.color : "secondary"}
                />
              ))}
            </Box>
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <CardContent sx={styles.cardContent}>
            <Link
              color="textPrimary"
              href={universityOfMichiganLink}
              gutterBottom
              variant="h5"
            >
              Completed coursework:
            </Link>
            <Box>
              {courses.map((course) => (
                <Typography key={course.name} gutterBottom>
                  <Typography color="secondary" variant="h6" component="span">
                    {course.subject}
                  </Typography>
                  :{" "}
                  <Typography color="textSecondary" component="i">
                    {course.name}
                  </Typography>
                </Typography>
              ))}
            </Box>
            <Typography variant="caption" color="textSecondary" gutterBottom>
              note: this is only the most relevant coursework, not an exhaustive
              list
            </Typography>
            <LikeButton likeType="card" likeName="umich_card" />
          </CardContent>
        </AccordionDetails>
      </Accordion>
    </Card>
  );
}

CompletedCourseworkCard.propTypes = {
  isDarkTheme: PropTypes.bool.isRequired,
};
