import { Link, Typography } from "@mui/material";
import portalStats from "../static/screenshots/laz_parent_portal_screenshot_1.webp";
import portalActivity from "../static/screenshots/laz_parent_portal_screenshot_2.webp";
import portalReports from "../static/screenshots/laz_parent_portal_screenshot_3.webp";
import studentBadges from "../static/screenshots/laz_badge_screenshot.webp";
import logo from "../static/logos/laz_icon.svg";
import Pictures, { picture } from "./Pictures.jsx";

const lazLink = `https://www.learninga-z.com/`;
const parentPortalLink = `https://www.kidsa-z.com/main/ParentHome`;
const kidsazLink = `https://www.kidsa-z.com/`;
const androidLink = `https://developer.android.com/`;
const androidKidazLink = `https://play.google.com/store/apps/details?id=com.learninga_z.onyourown`;
const kotlinLink = `https://kotlinlang.org/`;
const javaLink = `https://www.java.com/en/`;
const kotlinAdoptionLink = `https://developer.android.com/kotlin`;
const studentBadgeProjectLink = `https://www.learninga-z.com/site/breakroom/kidsaz-student-badges`;
const phpLink = `https://www.php.net/`;
const mySqlLink = `https://www.mysql.com/`;
const javascriptLink = `https://www.javascript.com/`;
const htmlLink = `https://developer.mozilla.org/en-US/docs/Web/HTML`;
const cssLink = `https://developer.mozilla.org/en-US/docs/Web/CSS`;

const badges = picture(studentBadges, 2541, 1263, "A student's badges on the Kids A-Z website");
const parentPortal = [
  picture(portalStats, 1440, 2960, "A child's quick stats in the Parent Portal"),
  picture(portalActivity, 1440, 2960, "A child's recent books in the Parent Portal"),
  picture(portalReports, 1440, 2960, "A child's progress reports in the Parent Portal"),
];

export const learningAZ = {
  id: "laz_card",
  title: "Learning A-Z",
  role: "Software Engineering Intern",
  logo,
  years: "2017–18",
  dates: "May 2017 → August 2018",
  skills: ["Android", "Kotlin", "Java", "JavaScript", "MySQL", "PHP"],
  pictures: [badges, ...parentPortal],
  // Shows whole badges where the cover is narrower than the picture.
  coverPosition: "left",
  summary: (
    <Typography>
      I worked at{" "}
      <Link color="secondary" href={lazLink}>
        Learning A-Z
      </Link>{" "}
      in Summer 2017 and Summer 2018 on two separate projects. Learning
      A-Z is an educational software company for elementary school
      students, and both of my projects were features to serve the
      students.
    </Typography>
  ),
  story: (
    <>
      <Typography>
        Each summer, outside of the main project I worked on a
        small project with the other interns and presented on a computer
        science-related research topic.
      </Typography>
      <Typography variant="h6" component="h3">
        Summer 2018
      </Typography>
      <Typography>
        In Summer 2018, I worked on the Android{" "}
        <Link color="secondary" href={parentPortalLink}>
          Parent Portal
        </Link>{" "}
        project. The Parent Portal is a dashboard for each student&#39;s
        parents to view their child&#39;s activity on the{" "}
        <Link color="secondary" href={kidsazLink}>
          Kids A-Z
        </Link>{" "}
        website. At the time, the Parent Portal only existed as a web app.{" "}
        <i>
          (fun fact: that was a project started by my brother John several
          years ago)
        </i>
        . My task was to bring that functionality to native mobile. I
        built an{" "}
        <Link color="secondary" href={androidLink}>
          Android
        </Link>{" "}
        app using the same APIs as the web application. I built a separate
        application from the{" "}
        <Link color="secondary" href={androidKidazLink}>
          existing Learning A-Z Android application
        </Link>{" "}
        because I wanted parents to have a streamlined way of viewing
        their children&#39;s activity instead of adding another user
        segment to the existing application. Later, they merged my code
        into the existing Android application, which now has separate
        logins for students, their parents, and their teachers.
      </Typography>
      <Typography>
        I built it using{" "}
        <Link color="secondary" href={kotlinLink}>
          Kotlin
        </Link>{" "}
        (as opposed to{" "}
        <Link color="secondary" href={javaLink}>
          Java
        </Link>
        ), which had{" "}
        <Link color="secondary" href={kotlinAdoptionLink}>
          just been officially adopted as an official language for Android
        </Link>{" "}
        at the time. I found that Kotlin was much easier to write clean
        code with.
      </Typography>
      <Typography>
        The project was picked up by a full-time developer and is{" "}
        <Link color="secondary" href={androidKidazLink}>
          live in production
        </Link>
        ! The following screenshots are from the production application:
      </Typography>
      <Pictures pictures={parentPortal} />
      <Typography variant="h6" component="h3">
        Summer 2017
      </Typography>
      <Typography>
        In Summer 2017, I worked on the{" "}
        <Link color="secondary" href={studentBadgeProjectLink}>
          Student Badge Project
        </Link>
        . This is an incentives program for the students in which they
        receive &#34;badges&#34; for achieving goals such as &#34;Read at
        least one book a day for five straight days&#34; or &#34;Complete
        eight 100% quizzes in a row&#34;.
      </Typography>
      <Typography>
        This badge program was only an idea at the time that I took it on,
        so much of the work was in planning. I particularly learned a lot
        from the struggle with how to represent the badges in the database
        in a way that minimizes load, and where to hook in the code that
        could tell us when students earned badges while still minimizing
        the number of API calls. This project was my first formal
        experience writing server-side code in{" "}
        <Link color="secondary" href={phpLink}>
          PHP
        </Link>{" "}
        /{" "}
        <Link color="secondary" href={mySqlLink}>
          MySQL
        </Link>{" "}
        and client-side code in{" "}
        <Link color="secondary" href={javascriptLink}>
          JavaScript
        </Link>{" "}
        /{" "}
        <Link color="secondary" href={htmlLink}>
          HTML
        </Link>{" "}
        /{" "}
        <Link color="secondary" href={cssLink}>
          CSS
        </Link>
        . I also partially integrated it into the{" "}
        <Link color="secondary" href={androidKidazLink}>
          existing Kids A-Z Android application
        </Link>
        .
      </Typography>
      <Typography>
        The project was picked up by full-time developers and is{" "}
        <Link color="secondary" href={androidKidazLink}>
          live in production
        </Link>{" "}
        today! The following screenshot is from the production site:
      </Typography>
      <Pictures pictures={[badges]} />
      <Typography>
        As a final note, I met some of the best people I have ever known
        during my two summers at Learning A-Z. They are welcoming,
        encouraging, great engineers and just good people.
      </Typography>
    </>
  ),
};
