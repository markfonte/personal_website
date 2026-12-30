import { Link, Typography } from "@mui/material";
import teslaOnboardPhotoOne from "../static/photos/tesla_onboard_photo_1.jpg";
import teslaOnboardPhotoTwo from "../static/photos/tesla_onboard_photo_2.webp";
import teslaCyberPhoto from "../static/photos/tesla_cyber_photo.webp";
import teslaRobotaxiPhoto from "../static/photos/news_article_15.webp";
import WorkCard from "./WorkCard.jsx";

const styles = {
  teslaPhoto: {
    margin: "4px",
    height: "auto",
    width: "100%",
    maxWidth: "300px",
  },
};

export default function TeslaCard() {
  return (
    <WorkCard
      id="tesla_card"
      likeName="tesla_card"
      title="Tesla"
      subheader="Senior Software Engineering Team Lead"
      logo="/media/tesla_logo.svg"
      logoAlt="Tesla banner"
      logoSx={{ aspectRatio: "2 / 1", maxWidth: "400px", margin: 0 }}
      dates="January 2023 → Present"
      types={["Full-Time"]}
      skills={[
        "Android",
        "C",
        "C++",
        "Go",
        "iOS",
        "JavaScript",
        "Kubernetes",
        "Python",
        "React",
        "React Native",
      ]}
    >
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        I am the software engineering team lead for the{" "}
        <b>Toolbox team</b> and product. The Toolbox web application is
        the primary tool used by technicians (Tesla and external) to
        diagnose and repair Tesla vehicles and Optimus robots. It has a
        rich feature set including the ability to connect to vehicles over
        the air or via a wired connection, run diagnostic tests, view
        vehicle data and logs, perform guided troubleshooting, talk to a
        custom chatbot, and much more. It is used by thousands of
        technicians worldwide and is a critical tool for Tesla Service,
        external technicians and DIY / Right To Repair Tesla owners. It is
        a huge honor and pleasure to work with such a talented team. Much
        more to come!
      </Typography>
      <Typography
        variant="body1"
        sx={{
          textAlign: "left",
          marginBottom: "16px"
        }}>
        Previously at Tesla, I worked on two pods within the same team:
      </Typography>
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        On the <b>Service & Roadside mobile app pod</b> I worked mostly on
        features in the &#34;Service&#34; section of the customer-facing
        mobile app. These features include the ability to schedule a
        Service visit and see details about your visit before, during and
        after. My main focus was typically on improving the user
        experience by making navigation, copy, user interactions and more
        just make <i>sense</i> to users intuitively. Basically, just
        whatever provides the most value to users. Since these features
        have millions of users, the value compounds!{" "}
        <Link href="https://www.notateslaapp.com/tesla-app-updates">
          <i>Not a Tesla App</i> does a good job of highlighting some of these
          improvements each release
        </Link>
      </Typography>
      <Typography variant="body1" sx={{
        marginBottom: "16px"
      }}>
        On the <b>on-vehicle diagnostics pod</b> I developed on-vehicle
        diagnostics firmware and center display UI development for Tesla
        vehicles in the Service Engineering organization. This involved
        owning, maintaining and contributing to the on-vehicle diagnostics
        interface, vehicle compliance with Diagnostics over IP protocol,
        Right-To-Repair efforts, technician-facing diagnostic tools and
        much more. Development was full-stack: from Linux buildroot to C++
        infrastructure to Python application layer to React and React
        Native (mobile app) development. My goal was to continually
        improve the experience of diagnosing and repairing Tesla vehicles
        for Tesla Service technicians, independent repairers and
        customers. It&#39;s a blast! ⚡️🚗
      </Typography>
      <Typography
        variant="body1"
        sx={{
          textAlign: "left",
          marginBottom: "16px"
        }}>
        <b>Some of my responsibilities include / have included:</b>
        <br />
        · Leading the Toolbox software team and its diagnostics work for
        Tesla vehicles and Optimus
        <br />
        · Co-owning Service & Roadside features in the customer-facing
        mobile app
        <br />
        · Writing and owning the core logic of the Maintenance Summary /
        Service History feature
        <br />
        · Co-writing and owning the DoIP service which communicates with
        diagnostic tools
        <br />
        · Co-owning the core logic of the ODIN diagnostic software for
        Service
        <br />
        · Contributing to the Vehicle Ops mobile application for Service
        <br />
        · Contributing to the Service Mode UI in the vehicle display
        <br />
        · Contributing to the Transport Mode UI in the vehicle display
        <br />· Mentoring some fantastic interns! (shoutout Yassine and
        Jason)
      </Typography>
      <img
        style={styles.teslaPhoto}
        src={teslaRobotaxiPhoto}
        alt="Tesla Robotaxi launch"
      />{" "}
      <img
        style={styles.teslaPhoto}
        src={teslaOnboardPhotoTwo}
        alt="Tesla onboard photo 2"
      />{" "}
      <img
        style={styles.teslaPhoto}
        src={teslaOnboardPhotoOne}
        alt="Tesla onboard photo 1"
      />{" "}
      <img
        style={styles.teslaPhoto}
        src={teslaCyberPhoto}
        alt="Tesla Cybertruck"
      />
    </WorkCard>
  );
}
