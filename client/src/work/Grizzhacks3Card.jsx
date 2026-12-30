import { Box, Link, Typography } from "@mui/material";
import congoaiLogo from "../static/logos/congoai_logo.svg";

import congoaiScreenshotOne from "../static/screenshots/congoai_screenshot_1.webp";

import congoaiDemoOne from "../static/photos/congoai_demo_1.webp";
import WorkCard from "./WorkCard.jsx";
import phoneScreenshot from "./phoneScreenshot.js";
import whiteInDarkMode from "../shared/whiteInDarkMode.js";

const grizzhacks3DevpostLink = `https://devpost.com/software/congoai`;
const grizzhacks3GithubLink = `https://github.com/nathan815/CongoAI`;
const vueLink = `https://vuejs.org/`;
const nodeLink = `https://nodejs.org/`;
const mongodbLink = `https://www.mongodb.com/`;
const mongooseLink = `https://mongoosejs.com/docs/`;

const styles = {
  congoaiLogo: {
    width: "50%",
    height: "auto",
  },
  demoImage: {
    width: "100%",
    height: "auto",
    maxWidth: "550px",
  },
};

export default function Grizzhacks3Card() {
  return (
    <WorkCard
      id="grizzhacks3_card"
      likeName="grizzhacks_card"
      title="Congo AI"
      subheader="Hackathon Project @ GrizzHacks 3"
      logo="/media/grizzhacks_banner.webp"
      logoAlt="GrizzHacks 3 banner"
      logoSx={{ aspectRatio: "1200 / 445" }}
      dates="September 2018"
      types={["Hackathon"]}
      skills={["JavaScript", "Vue.js"]}
    >
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        GrizzHacks 3 was the first hackathon I ever competed in. We built
        an online store where users could buy and sell pre-trained machine
        learning models. While we did not completely finish, users could
        use our store to post pre-trained machine learning models, view
        models that others had posted, buy them, and even test them out
        in-store before purchasing!
      </Typography>
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        We built the web store using{" "}
        <Link color="secondary" href={vueLink}>
          Vue.js
        </Link>{" "}
        and the server using{" "}
        <Link color="secondary" href={nodeLink}>
          NodeJS
        </Link>
        ,
        <Link color="secondary" href={mongodbLink}>
          {" "}
          MongoDB{" "}
        </Link>
        and{" "}
        <Link color="secondary" href={mongooseLink}>
          Mongoose
        </Link>
        . Credit goes to my team for making the vast majority of this
        project - I was just learning most of this stuff at the time!
      </Typography>
      <img
        src={congoaiScreenshotOne}
        style={phoneScreenshot}
        alt="Congo AI screenshot 1"
      />
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        We won{" "}
        <Typography color="secondary" sx={{
          display: "inline"
        }}>
          <b>
            <i>Best DevOps Hack, Presented by Ally Financial</i>
          </b>
        </Typography>
        ,{" "}
        <Typography color="secondary" sx={{
          display: "inline"
        }}>
          <b>
            <i>Best use of Dynatrace</i>
          </b>
        </Typography>
        , and a{" "}
        <Typography color="secondary" sx={{
          display: "inline"
        }}>
          <b>
            <i>Top 10 finish</i>
          </b>
        </Typography>
        .
      </Typography>
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        View it on{" "}
        <Link color="secondary" href={grizzhacks3DevpostLink}>
          Devpost
        </Link>{" "}
        or{" "}
        <Link color="secondary" href={grizzhacks3GithubLink}>
          GitHub
        </Link>
      </Typography>
      <img
        src={congoaiDemoOne}
        style={styles.demoImage}
        alt="Congo demo 1"
      />
      <br />
      <Box
        component="img"
        src={congoaiLogo}
        sx={[styles.congoaiLogo, whiteInDarkMode]}
        title="CongoAI logo"
        alt="CongoAI logo"
      />
    </WorkCard>
  );
}
