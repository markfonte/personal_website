import { Box, Link, Typography } from "@mui/material";
import WorkCard from "./WorkCard.jsx";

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

export default function CompletedCourseworkCard() {
  return (
    <WorkCard
      id="completed_coursework_card"
      likeName="umich_card"
      title="University of Michigan"
      subheader="Graduated May 2020 · Bachelor's of Computer Science in Engineering · Minor in Entrepreneurship"
      logo="/media/university_of_michigan_logo.svg"
      darkModeLogo="/media/university_of_michigan_logo_light.svg"
      logoAlt="University of Michigan banner logo"
      logoSx={{ aspectRatio: "214 / 42.6", maxWidth: "500px" }}
      dates="September 2016 → May 2020"
      centered
    >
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
    </WorkCard>
  );
}
