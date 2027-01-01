import { Link } from "@mui/material";

const files = import.meta.glob("../static/photos/news_article_*.webp", { eager: true, import: "default" });

const jobLink =
  "https://www.tesla.com/careers/search/job/backend-engineer-toolbox-diagnostics-vehicle-software-279041";

// The card starts with the first two. A note explains what an article has to do with me.
const articles = [
  {
    id: "vehicle_hub",
    title: "Introducing Vehicle Hub in Tesla Toolbox!",
    date: "October 23, 2026",
    link: "https://x.com/markfonte/status/2113739929872404796",
    linkText: "View on X",
    picture: { name: "21", width: 1200, height: 794, position: "top", alt: "The Vehicle Hub page in Toolbox, with a Model Y and its recent alerts" },
    blurb: `Vehicle Hub is your new homepage to view diagnostic information, run Autodiag and ODIN routines, see interactive schematics and so much more`,
    noteTitle: "More details",
    note: "I am the team lead for the Tesla Toolbox software team. A lot of people worked hard to build and release these diagnostic features. Congrats to the team!",
  },
  {
    id: "hiring",
    title: "I'm hiring!",
    date: "August 15, 2026",
    link: "https://www.linkedin.com/posts/mark-fonte_backend-engineer-toolbox-diagnostics-vehicle-activity-7494182355264475136-3RCT",
    linkText: "View on LinkedIn",
    picture: { name: "18", width: 800, height: 418, alt: "Five Teslas parked at Superchargers" },
    blurb: (
      <>
        I&apos;m still looking for another senior backend web developer! If
        you&apos;re an outstanding web backend developer who wants to build some
        cool shit,{" "}
        <Link href={jobLink} underline="hover">
          apply here
        </Link>
        . Come join our team 🫡
      </>
    ),
    noteTitle: "More details",
    note: "I am the team lead for the Tesla Toolbox software team. We are still looking for great backend software engineers to join us!",
  },
  {
    id: "iphone_duo",
    title: "iPhone Duo x Tesla Toolbox 👀",
    date: "October 24, 2026",
    link: "https://x.com/markfonte/status/2114073209674887377",
    linkText: "View on X",
    picture: { name: "23", width: 1000, height: 1128, position: "top", alt: "A Car Status Check that passed in Toolbox on an iPhone Duo" },
    blurb: `Running a Car Status Check in Toolbox on the iPhone Duo`,
  },
  {
    id: "system_panels",
    title: "A panel for each system in Vehicle Hub",
    date: "October 23, 2026",
    link: "https://x.com/markfonte/status/2113740334047846455",
    linkText: "View on X",
    picture: { name: "22", width: 1200, height: 792, position: "top", alt: "The Infotainment panel in Vehicle Hub, with a list of actions to run" },
    blurb: `Toolbox's Vehicle Hub has a dedicated panel for each system (like Service Mode) where you can find relevant diagnostic information and actions. For example, if your car is having audio issues, try running the "Diagnose Audio Issues" Autodiag routine!`,
  },
  {
    id: "local_connections",
    title: "Introducing automatic local connections in Toolbox!",
    date: "October 16, 2026",
    link: "https://x.com/markfonte/status/2111240084661870714",
    linkText: "View on X",
    picture: { name: "20", width: 900, height: 1058, position: "bottom", alt: "The setting for automatic local connections in Toolbox" },
    blurb: `Now when you connect your laptop to your Tesla, Toolbox will automatically connect to it. It's a small quality of life improvement, but for anyone who's done it a million times, hopefully your life just got a little easier 🙃`,
  },
  {
    id: "vehicle_access",
    title: "Tesla diagnostics — next-level vehicle access",
    date: "June 5, 2026",
    link: "https://www.vehicleservicepros.com/service-repair/diagnostics-and-drivability/blog/55379378/tesla-diagnostics-next-level-vehicle-access",
    linkText: "Read on Vehicle Service Pros",
    picture: { name: "19b", width: 1200, height: 609, alt: "Charts of vehicle signals in Toolbox" },
    blurb: `Tesla's Toolbox platform offers advanced remote diagnostics, allowing technicians to remotely access vehicle data, pull logs, run Autodiag routines, and even activate Service Mode Plus after owner authorization.`,
    isQuote: true,
    note: "I am the team lead for the Tesla Toolbox software team",
  },
  {
    id: "toolbox_breakdown",
    title: "InsideEVs' Toolbox breakdown",
    date: "August 26, 2025",
    link: "https://insideevs.com/news/770132/tesla-toolbox-diagnostic-software-mechanic/",
    linkText: "Read on InsideEVs",
    picture: { name: "17", width: 500, height: 281, alt: "Someone standing next to a dark blue Model S" },
    blurb: `Everything is possible, from resetting the latch sensors to performing a fluid flush and refill procedure. These systems are what mechanics use to get pin-level data about where electrical faults occur, and detailed breakdowns of fault code set criteria. Drive unit replacements and high-voltage battery replacements are also possible using Tesla Toolbox 3, because it's exactly the same software that Tesla uses at its Service Centers. It's great that Tesla offers an official diagnostics tool. There are also service manuals available for free. If you're willing to learn, though, there's no reason that you can't keep these cars running yourself.`,
    isQuote: true,
    note: "I am the team lead for the Tesla Toolbox software team",
  },
  {
    id: "maintenance_summary",
    title: "Maintenance Summary feature",
    date: "August 2, 2025",
    link: "https://www.notateslaapp.com/news/2629/teslas-maintenance-summary-teslas-digital-service-records",
    linkText: "Read on Not a Tesla App",
    picture: { name: "16", width: 500, height: 313, alt: "Maintenance Summary on a Tesla touchscreen, in light mode" },
    blurb: "Late last year, Tesla added a new feature called Maintenance Summary that makes it easier to keep track of your vehicle's maintenance. These are digital records that are kept with your vehicle, even after you sell it or trade it in.\nThis is an excellent feature for owners to be familiar with, not only to be reminded of upcoming maintenance but also to let future owners of the vehicle know the maintenance that has been performed.",
    isQuote: true,
    note: "Antoine Desanti and I built and own Maintenance Summary on all Tesla vehicles",
  },
  {
    id: "robotaxi_launch",
    title: "Robotaxi launch in Austin!",
    date: "June 22, 2025",
    link: "https://x.com/srihari__/status/1936884576661704904",
    linkText: "View on X",
    picture: { name: "15", width: 500, height: 375, alt: "The Tesla Robotaxi team on launch day" },
    blurb: `Antoine Desanti, Leon Vieth and I built and own the software that the Tesla Robotaxi fleet uses to maintain the vehicles each night`,
  },
  {
    id: "mobile_app",
    title: "Tesla mobile app updates",
    date: "March 28, 2025",
    link: "https://www.notateslaapp.com/tesla-app-updates/version/4.43.5/release-notes",
    linkText: "Read on Not a Tesla App",
    picture: { name: "14", width: 548, height: 679, position: "bottom", alt: "A filter for past service visits in the Tesla app" },
    blurb: `See some of the Service Improvements shipped in v4.41.5, v4.42.5 and v4.43.5`,
    note: "I was on the Service mobile app team and wrote some of the features mentioned here",
  },
  {
    id: "maintenance_summary_launch",
    title: "Introducing Maintenance Summary",
    date: "December 7, 2024",
    link: "https://x.com/tesla_raj/status/1865275664481587253",
    linkText: "View on X",
    picture: { name: "8", width: 450, height: 283, alt: "Maintenance Summary on a Tesla touchscreen, in dark mode" },
    blurb: `Antoine Desanti and I released a customer-facing extension of the Service History panel, called Maintenance Summary, which shows a simplified view of the last time each category of maintenance was performed on the vehicle. It's easily accessible in the Service tab on the vehicle touchscreen.`,
  },
  {
    id: "service_history",
    title: "Service History feature",
    date: "November 12, 2024",
    link: "https://www.notateslaapp.com/news/2367/first-look-at-teslas-new-service-history-feature-photos",
    linkText: "Read on Not a Tesla App",
    picture: { name: "7", width: 450, height: 431, position: "top", alt: "Release notes for the Service History panel on a Tesla touchscreen" },
    blurb: `Antoine Desanti and I released a panel on all vehicles in Service Mode that allows users to view and record the physical maintenance that was performed on it. This adds transparency and even persists change of ownership and factory reset.`,
  },
  {
    id: "service_mode_plus",
    title: "Service Mode Plus via mobile app",
    date: "May 16, 2024",
    link: "https://service.tesla.com/docs/ModelY/ServiceManual/en-us/GUID-AF834DEF-F232-4A61-8248-98612C2AD7E7.html",
    linkText: "Read in the Service Manual",
    picture: { name: "9", width: 450, height: 472, position: "bottom", alt: "The Mode Plus button in the Vehicle Ops app, outlined in red" },
    blurb: `Sam Charles and I released a feature on the Vehicle Ops mobile app that enters the vehicle into Service Mode Plus and unlocks the Gateway with a single button click. Since it uses Bluetooth, a technician no longer needs to have a wired connection to the vehicle in order to enter into this state!`,
  },
  {
    id: "screenshots",
    title: "Screenshots via ODIN / Toolbox",
    date: "February 5, 2024",
    link: "https://www.youtube.com/watch?v=kynjY6b31og",
    linkText: "Watch on YouTube",
    picture: { name: "10", width: 450, height: 253, position: "left", alt: 'A video cover that says "Tesla Screenshots, 2024.2.2.1 and Later"' },
    blurb: `Learn how to take a screenshot of your Tesla's center display. This new screenshot feature is enabled on vehicles with Tesla firmware 2024.2.2.1 and above using Tesla's Toolbox software. See service.tesla.com for prices and access`,
    isQuote: true,
    note: "Harsha Laxman and I wrote and shipped this small feature for ODIN (on the vehicle) and Toolbox (web app)",
  },
  {
    id: "obd_port",
    title: "Tesla diagnostics over OBD port",
    date: "June 6, 2023",
    link: "https://n.news.naver.com/mnews/article/029/0002817931",
    linkText: "Read on Naver News (in Korean)",
    picture: { name: "2", width: 540, height: 305, position: "left", alt: 'A news headline: "Tesla, which refused to provide vehicle diagnostic information, now changes its stance"' },
    blurb: `I helped build the service that implements the DoIP Protocol (ISO 13400-2) to support these Korean regulations`,
  },
  {
    id: "eypex",
    title: "Eypex performs hostile takeover of JustLight",
    date: "March 28, 2023",
    link: "https://www.businesswire.com/news/home/20230328005203/en/Automotive-Lighting-Supplier-Eypex-Corporation-Enters-Consumer-Market-Through-Acquisition-of-JustLight%E2%84%A2",
    linkText: "Read on Business Wire",
    picture: { name: "6", width: 540, height: 360, alt: "The front of a Chevrolet" },
    blurb: (
      <>
        Eypex Corporation, an automotive supplier and early investor in us at
        JustLight, performed a hostile takeover using the U.S. court system and
        their willingness to lie, steal, forge documents, threaten, intimidate
        and perform illegal acts. Their owner, CEO, head of engineering, and
        many more spearheaded this effort. They built our first generation
        product, which was riddled with defects, extremely expensive, and
        neither FDA nor FCC compliant (and still isn&apos;t)... so we found a
        much better manufacturer in Light Tree Ventures. With other revenue
        streams to fund their legal misdoings and an aptitude for vengeance,
        they filed bogus claims against us in court - then lost, appealed, and
        waited until they had bled us dry of legal fees and investor confidence.
        Eventually they bought our assets out of bankruptcy and pretended it was
        an acquisition. <b>It was not.</b>
      </>
    ),
    note: "I was the software engineering team lead at JustLight, and a minority shareholder in the company. I was in the room with them and our exec team as they lied, cheated and performed illegal acts. Best of luck to them 😆",
  },
  {
    id: "clinical_trials",
    title: "JustLight launches FDA clinical trials",
    date: "April 7, 2022",
    link: "https://www.medicaldevice-network.com/news/justlight-sunflower-rx-alzheimers-disease/",
    linkText: "Read on Medical Device Network",
    picture: { name: "5", width: 540, height: 469, position: "top", alt: "An older person smiling next to a glowing lamp shaped like a sunflower" },
    blurb: `JustLight has launched clinical trials to evaluate its Sunflower Rx medical device, which provides smart photobiomodulation (PBM) treatment for Alzheimer's disease. PBM is the medicinal use of red or near-infrared light for repairing, energising and healing cells in the body without any side effects. The device uses specific wavelengths of near-infrared light to bypass the skull and be directly absorbed by the brain ... Developed in partnership with Kaiyan Medical and Light Tree Ventures, the technology aims to be the first US Food and Drug Administration (FDA)-approved safe and effective medical device for Alzheimer's in the world.`,
    isQuote: true,
    note: "I was the software engineering team lead at JustLight, and a minority shareholder in the company. This was a major step for the company at the time, and would have passed clinical trials if it wasn't for Eypex's ineptitude",
  },
];

export const newsArticles = articles.map(({ picture: { name, ...picture }, ...article }) => {
  const src = files[`../static/photos/news_article_${name}.webp`];
  return {
    ...article,
    // Some of these are small, so the full-screen view doesn't stretch them.
    picture: { ...picture, src, small: src, title: article.title, maxWidth: picture.width },
  };
});
