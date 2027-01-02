import { Link, Typography } from "@mui/material";
import onboardPhotoOne from "../static/photos/tesla_onboard_photo_1.jpg";
import onboardPhotoTwo from "../static/photos/tesla_onboard_photo_2.webp";
import cybertruck from "../static/photos/home/cybertruck.webp";
import cybertruckSmall from "../static/photos/home/cybertruck-small.webp";
import robotaxiTeam from "../static/photos/home/robotaxi-team.webp";
import robotaxiTeamSmall from "../static/photos/home/robotaxi-team-small.webp";
import logo from "../static/logos/tesla_icon.svg";
import Pictures, { picture } from "./Pictures.jsx";

const robotaxi = {
  ...picture(robotaxiTeam, 2048, 1536, "The Tesla Robotaxi team on launch day"),
  small: robotaxiTeamSmall,
};
const photos = [
  picture(onboardPhotoTwo, 400, 300, "Mark and four others at a picnic table at night"),
  picture(onboardPhotoOne, 400, 533, "Mark and three others outside in the sun"),
  { ...picture(cybertruck, 1536, 2048, "Mark next to a Cybertruck at night"), small: cybertruckSmall },
];

export const tesla = {
  id: "tesla_card",
  title: "Tesla",
  role: "Senior Software Engineering Team Lead",
  logo,
  years: "2023–now",
  dates: "January 2023 → Present",
  skills: ["Android", "C", "C++", "Go", "iOS", "JavaScript", "Kubernetes", "Python", "React", "React Native"],
  pictures: [robotaxi, ...photos],
  summary: (
    <Typography>
      I am the software engineering team lead for the <b>Toolbox team</b> and
      product. The Toolbox web application is the primary tool used by
      technicians (Tesla and external) to diagnose and repair Tesla vehicles,
      Robotaxis and Optimus robots.
    </Typography>
  ),
  story: (
    <>
      <Typography>
        It has a rich feature set including the ability to connect to vehicles
        over the air or via a wired connection, run diagnostic tests, view
        vehicle data and logs, perform guided troubleshooting, talk to a
        custom chatbot, and much more. It is used by thousands of
        technicians worldwide and is a critical tool for Tesla Service,
        external technicians and DIY / Right To Repair Tesla owners.
      </Typography>
      <Typography>
        Previously at Tesla, I worked on two pods within the same team:
      </Typography>
      <Typography>
        On the <b>Service & Roadside mobile app pod</b> I worked mostly on
        features in the &#34;Service&#34; section of the customer-facing
        mobile app. These features include the ability to schedule a
        Service visit and see details about your visit before, during and
        after. My main focus was typically on improving the user
        experience by making navigation, copy, user interactions and more
        just make <i>sense</i> to users intuitively. These features have millions
        of users.{" "}
        <Link
          color="secondary"
          href="https://www.notateslaapp.com/tesla-app-updates"
        >
          <i>Not a Tesla App</i> does a good job of highlighting some of these
          improvements each release.
        </Link>
      </Typography>
      <Typography>
        On the <b>on-vehicle diagnostics pod</b> I developed on-vehicle
        diagnostics firmware and center display UI for Tesla
        vehicles in the Service Engineering organization. This involved
        owning, maintaining and contributing to the on-vehicle diagnostics
        interface, vehicle compliance with Diagnostics over IP protocol,
        Right-To-Repair efforts, technician-facing diagnostic tools and
        much more. Development was full-stack: from Linux buildroot to C++
        infrastructure to Python application layer to React and React
        Native (mobile app) development. My goal was to continually
        improve the experience of diagnosing and repairing Tesla vehicles
        for Tesla Service technicians, independent repairers and
        customers.
      </Typography>
      <Typography>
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
        <br />
        · Mentoring interns
      </Typography>
      <Pictures pictures={photos} />
    </>
  ),
};
