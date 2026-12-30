import { Link, Typography } from "@mui/material";

import roadMapperScreenshotOne from "../static/screenshots/ice_road_mappers_screenshot_1.webp";
import WorkCard from "./WorkCard.jsx";

const vueLink = `https://vuejs.org/`;
const mapboxApiLink = `https://docs.mapbox.com/api/`;
const wazeLink = `https://www.waze.com/`;
const pythonLink = `https://www.python.org/`;
const flaskLink = `https://flask.palletsprojects.com/en/1.1.x/`;
const sqliteLink = `https://docs.python.org/2/library/sqlite3.html`;

const styles = {
  screenshotOne: {
    height: "auto",
    width: "100%",
    maxWidth: "560px",
  },
};

export default function RoadMapperCard() {
  return (
    <WorkCard
      id="road_mapper_card"
      likeName="road_mapper_card"
      title="Road Mapper"
      subheader="EECS 493 Class Project"
      logo="/media/road_mapper_logo.png"
      logoAlt="Road Mapper logo"
      logoSx={{ aspectRatio: "1", maxWidth: "120px" }}
      dates="March 2020 → April 2020"
      types={["Class Project"]}
      skills={["JavaScript", "Python", "SQLite", "Vue.js"]}
    >
      <Typography variant="body1" gutterBottom>
        This was just a small project that we worked on for EECS 493
        during my final semester in college. It was really fun because I
        got to use{" "}
        <Link color="secondary" href={vueLink}>
          Vue.js
        </Link>{" "}
        for the first time on an actual web application. It was very
        simple to use, and I loved how lightweight it was (with a single
        import you can start using Vue right away in any web application).
        <br />
        <br />
        The application was modeled off of how applications like{" "}
        <Link color="secondary" href={wazeLink}>
          Waze
        </Link>{" "}
        allow users to indicate driving hazards and speed traps that they
        find. We used the same concept to crowdsource the presence of
        (primarily winter) walking hazards like ice, snow and mud. Using
        the{" "}
        <Link color="secondary" href={mapboxApiLink}>
          Mapbox API
        </Link>{" "}
        we had a map that allowed users to create, read, update and delete
        different walking hazards. They could enter a description, drag
        markers to a spot, select the type of hazard, and even use
        built-in walking directions. We stored the currently-active
        hazards in a{" "}
        <Link color="secondary" href={sqliteLink}>
          SQLite
        </Link>{" "}
        database managed by a{" "}
        <Link color="secondary" href={pythonLink}>
          Python
        </Link>{" "}
        <Link color="secondary" href={flaskLink}>
          Flask
        </Link>{" "}
        application.
      </Typography>
      <br />
      <img
        src={roadMapperScreenshotOne}
        style={styles.screenshotOne}
        title="Road Mappers screenshot 1"
        alt="Road Mappers screenshot 1"
      />
      <Typography variant="body1" gutterBottom>
        <br />
        Although we never released it to the public, it was a great
        experience with a new framework and a new API. It was also a
        testament to how smoothly a project can be built if the team is on
        the same page, despite being made entirely during quarantine!
      </Typography>
    </WorkCard>
  );
}
