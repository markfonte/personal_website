import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  IconButton,
  Link,
  Tooltip,
  Typography,
  Box,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

import newsArticle2 from "../static/photos/news_article_2.webp";
import newsArticle5 from "../static/photos/news_article_5.webp";
import newsArticle6 from "../static/photos/news_article_6.webp";
import newsArticle7 from "../static/photos/news_article_7.webp";
import newsArticle8 from "../static/photos/news_article_8.webp";
import newsArticle9 from "../static/photos/news_article_9.webp";
import newsArticle10 from "../static/photos/news_article_10.webp";
import newsArticle14 from "../static/photos/news_article_14.webp";
import newsArticle15 from "../static/photos/news_article_15.webp";
import newsArticle16 from "../static/photos/news_article_16.webp";
import newsArticle17 from "../static/photos/news_article_17.webp";
import newsArticle18 from "../static/photos/news_article_18.webp";
import newsArticle19b from "../static/photos/news_article_19b.webp";
import newsArticle20 from "../static/photos/news_article_20.webp";
import newsArticle21 from "../static/photos/news_article_21.webp";
import newsArticle22 from "../static/photos/news_article_22.webp";
import newsArticle23 from "../static/photos/news_article_23.webp";
import PropTypes from "prop-types";

import LikeButton from "../shared/LikeButton";

import githubLogoLight from "../static/logos/github_logo_light.svg";
import githubLogoDark from "../static/logos/github_logo_dark.svg";
import linkedinLogo from "../static/logos/linkedin_logo.svg";
import instagramLogo from "../static/logos/instagram_logo.svg";
import xLogoLight from "../static/logos/x_logo_light.svg";
import xLogoDark from "../static/logos/x_logo_dark.svg";

const jobLink =
  "https://www.tesla.com/careers/search/job/backend-engineer-toolbox-diagnostics-vehicle-software-279041";

const highlightedArticles = [
  {
    id: 21,
    title: "Introducing Vehicle Hub in Tesla Toolbox!",
    link: "https://x.com/markfonte/status/2113739929872404796",
    date: "October 23, 2026",
    cover: newsArticle21,
    coverRatio: "1200 / 794",
    blurb: `Vehicle Hub is your new homepage to view diagnostic information, run Autodiag and ODIN routines, see interactive schematics and so much more`,
    relationship:
      "I am the team lead for the Tesla Toolbox software team. A lot of people worked hard to build and release these diagnostic features. Congrats to the team!",
    isQuote: false,
  },
  {
    id: 18,
    title: "I'm hiring!",
    link: "https://www.linkedin.com/posts/mark-fonte_backend-engineer-toolbox-diagnostics-vehicle-activity-7494182355264475136-3RCT",
    date: "August 15, 2026",
    cover: newsArticle18,
    coverRatio: "800 / 418",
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
    relationship:
      "I am the team lead for the Tesla Toolbox software team. We are still looking for great backend software engineers to join us!",
    isQuote: false,
  },
];

const articles = [
  {
    id: 23,
    title: "iPhone Duo x Tesla Toolbox 👀",
    link: "https://x.com/markfonte/status/2114073209674887377",
    date: "October 24, 2026",
    cover: newsArticle23,
    blurb: `Running a Car Status Check in Toolbox on the iPhone Duo`,
    isQuote: false,
    relationship: "I am the team lead for the Tesla Toolbox software team",
  },
  {
    id: 22,
    title: "A panel for each system in Vehicle Hub",
    link: "https://x.com/markfonte/status/2113740334047846455",
    date: "October 23, 2026",
    cover: newsArticle22,
    blurb: `Toolbox's Vehicle Hub has a dedicated panel for each system (like Service Mode) where you can find relevant diagnostic information and actions. For example, if your car is having audio issues, try running the "Diagnose Audio Issues" Autodiag routine!`,
    isQuote: false,
    relationship: "I am the team lead for the Tesla Toolbox software team",
  },
  {
    id: 20,
    title: "Introducing automatic local connections in Toolbox!",
    link: "https://x.com/markfonte/status/2111240084661870714",
    date: "October 16, 2026",
    cover: newsArticle20,
    blurb: `Now when you connect your laptop to your Tesla, Toolbox will automatically connect to it. It's a small quality of life improvement, but for anyone who's done it a million times, hopefully your life just got a little easier 🙃`,
    isQuote: false,
    relationship: "I am the team lead for the Tesla Toolbox software team",
  },
  {
    id: 19,
    title: "Tesla diagnostics — next-level vehicle access",
    date: "June 5, 2026",
    link: "https://www.vehicleservicepros.com/service-repair/diagnostics-and-drivability/blog/55379378/tesla-diagnostics-next-level-vehicle-access",
    cover: newsArticle19b,
    blurb: `Tesla's Toolbox platform offers advanced remote diagnostics, allowing technicians to remotely access vehicle data, pull logs, run Autodiag routines, and even activate Service Mode Plus after owner authorization.`,
    isQuote: true,
    relationship: "I am the team lead for the Tesla Toolbox software team",
  },
  {
    id: 17,
    title: "InsideEVs' Toolbox breakdown",
    date: "August 26, 2025",
    link: "https://insideevs.com/news/770132/tesla-toolbox-diagnostic-software-mechanic/",
    cover: newsArticle17,
    blurb: `Everything is possible, from resetting the latch sensors to performing a fluid flush and refill procedure. These systems are what mechanics use to get pin-level data about where electrical faults occur, and detailed breakdowns of fault code set criteria. Drive unit replacements and high-voltage battery replacements are also possible using Tesla Toolbox 3, because it's exactly the same software that Tesla uses at its Service Centers. It's great that Tesla offers an official diagnostics tool. There are also service manuals available for free. If you're willing to learn, though, there's no reason that you can't keep these cars running yourself.`,
    isQuote: true,
    relationship: "I am the team lead for the Tesla Toolbox software team",
  },
  {
    id: 16,
    title: "Maintenance Summary feature",
    date: "August 2, 2025",
    link: "https://www.notateslaapp.com/news/2629/teslas-maintenance-summary-teslas-digital-service-records",
    cover: newsArticle16,
    blurb:
      "Late last year, Tesla added a new feature called Maintenance Summary that makes it easier to keep track of your vehicle's maintenance. These are digital records that are kept with your vehicle, even after you sell it or trade it in.\nThis is an excellent feature for owners to be familiar with, not only to be reminded of upcoming maintenance but also to let future owners of the vehicle know the maintenance that has been performed.",
    isQuote: true,
    relationship:
      "Antoine Desanti and I built and own Maintenance Summary on all Tesla vehicles",
  },
  {
    id: 15,
    title: "Robotaxi launch in Austin!",
    link: "https://x.com/srihari__/status/1936884576661704904",
    date: "June 22, 2025",
    cover: newsArticle15,
    blurb: `Antoine Desanti, Leon Vieth and I built and own the software that the Tesla Robotaxi fleet uses to maintain the vehicles each night`,
    isQuote: false,
  },
  {
    id: 14,
    title: "Tesla mobile app updates",
    link: "https://www.notateslaapp.com/tesla-app-updates/version/4.43.5/release-notes",
    date: "March 28, 2025",
    cover: newsArticle14,
    blurb: `See some of the Service Improvements shipped in v4.41.5, v4.42.5 and v4.43.5`,
    isQuote: false,
    relationship:
      "I was on the Service mobile app team and wrote some of the features mentioned here",
  },
  {
    id: 8,
    title: "Maintenance Summary feature",
    link: "https://x.com/tesla_raj/status/1865275664481587253",
    cover: newsArticle8,
    date: "December 7, 2024",
    blurb: `Antoine Desanti and I released a customer-facing extension of the Service History panel, called Maintenance Summary, which shows a simplified view of the last time each category of maintenance was performed on the vehicle. It's easily accessible in the Service tab on the vehicle touchscreen.`,
    isQuote: false,
  },
  {
    id: 7,
    title: "Service History feature",
    link: "https://www.notateslaapp.com/news/2367/first-look-at-teslas-new-service-history-feature-photos",
    cover: newsArticle7,
    date: "November 12, 2024",
    blurb: `Antoine Desanti and I released a panel on all vehicles in Service Mode that allows users to view and record the physical maintenance that was performed on it. This adds transparency and even persists change of ownership and factory reset.`,
    isQuote: false,
  },
  {
    id: 9,
    title: "Service Mode Plus via mobile app",
    link: "https://service.tesla.com/docs/ModelY/ServiceManual/en-us/GUID-AF834DEF-F232-4A61-8248-98612C2AD7E7.html",
    cover: newsArticle9,
    date: "May 16, 2024",
    blurb: `Sam Charles and I released a feature on the Vehicle Ops mobile app that enters the vehicle into Service Mode Plus and unlocks the Gateway with a single button click. Since it uses Bluetooth, a technician no longer needs to have a wired connection to the vehicle in order to enter into this state!`,
    isQuote: false,
  },
  {
    id: 10,
    title: "Screenshots via ODIN / Toolbox",
    link: "https://www.youtube.com/watch?v=kynjY6b31og",
    cover: newsArticle10,
    date: "February 5, 2024",
    blurb: `Learn how to take a screenshot of your Tesla's center display. This new screenshot feature is enabled on vehicles with Tesla firmware 2024.2.2.1 and above using Tesla's Toolbox software. See service.tesla.com for prices and access`,
    isQuote: true,
    relationship:
      "Harsha Laxman and I wrote and shipped this small feature for ODIN (on the vehicle) and Toolbox (web app)",
  },
  {
    id: 2,
    title: "Tesla diagnostics over OBD port",
    link: "https://n.news.naver.com/mnews/article/029/0002817931",
    cover: newsArticle2,
    date: "June 6, 2023",
    blurb: `I helped build the service that implements the DoIP Protocol (ISO 13400-2) to support these Korean regulations`,
    isQuote: false,
  },
  {
    id: 6,
    title: "Eypex performs hostile takeover of JustLight",
    link: "https://www.businesswire.com/news/home/20230328005203/en/Automotive-Lighting-Supplier-Eypex-Corporation-Enters-Consumer-Market-Through-Acquisition-of-JustLight%E2%84%A2",
    cover: newsArticle6,
    date: "March 28, 2023",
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
    isQuote: false,
    relationship:
      "I was the software engineering team lead at JustLight, and a minority shareholder in the company. I was in the room with them and our exec team as they lied, cheated and performed illegal acts. Best of luck to them 😆",
  },
  {
    id: 5,
    title: "JustLight launches FDA clinical trials",
    link: "https://www.medicaldevice-network.com/news/justlight-sunflower-rx-alzheimers-disease/",
    cover: newsArticle5,
    date: "April 7, 2022",
    blurb: `JustLight has launched clinical trials to evaluate its Sunflower Rx medical device, which provides smart photobiomodulation (PBM) treatment for Alzheimer's disease. PBM is the medicinal use of red or near-infrared light for repairing, energising and healing cells in the body without any side effects. The device uses specific wavelengths of near-infrared light to bypass the skull and be directly absorbed by the brain ... Developed in partnership with Kaiyan Medical and Light Tree Ventures, the technology aims to be the first US Food and Drug Administration (FDA)-approved safe and effective medical device for Alzheimer's in the world.`,
    isQuote: true,
    relationship:
      "I was the software engineering team lead at JustLight, and a minority shareholder in the company. This was a major step for the company at the time, and would have passed clinical trials if it wasn't for Eypex's ineptitude",
  },
];

const githubLink = `https://github.com/markfonte`;
const linkedinLink = `https://linkedin.com/in/mark-fonte/`;
const instagramLink = `https://www.instagram.com/mark_fonte21/`;
const xLink = `https://x.com/markfonte`;

const links = [
  {
    name: "GitHub",
    image: githubLogoLight,
    imageDark: githubLogoDark,
    link: githubLink,
  },
  {
    name: "LinkedIn",
    image: linkedinLogo,
    link: linkedinLink,
  },
  {
    name: "Instagram",
    image: instagramLogo,
    link: instagramLink,
  },
  {
    name: "X",
    image: xLogoLight,
    imageDark: xLogoDark,
    link: xLink,
  },
];

const styles = {
  cardActionIcon: {
    width: "24px",
    height: "24px",
  },
  expansionHeaderContainer: {
    display: "flex",
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
  },
  articleCover: {
    maxWidth: "385px",
    width: "100%",
  },
  highlightedArticle: {
    flex: "1 1 290px",
    maxWidth: "374px",
    margin: "8px",
    padding: "4px",
  },
  article: {
    maxWidth: "385px",
    width: "100%",
    margin: "8px",
    padding: "4px",
  },
  articles: {
    display: "flex",
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    flexWrap: "wrap",
  },
};

export default function NewsCard({ isDarkTheme }) {
  return (
    <Card raised id="news_card" className="large-card">
      <Accordion>
        <AccordionSummary
          aria-label="News"
          aria-controls="news-content"
          id="news-header"
          expandIcon={
            <Tooltip title="expand / collapse card" arrow>
              <ExpandMoreIcon />
            </Tooltip>
          }
        >
          <Box sx={styles.expansionHeaderContainer}>
            <CardHeader
              className="card-header"
              title={"Recent News 📰"}
              subheader="expand to see more! →"
            />

            <Box sx={styles.articles}>
              {highlightedArticles.map((article) => (
                <Card raised key={article.id} sx={styles.highlightedArticle}>
                  <img
                    src={article.cover}
                    alt=""
                    style={{
                      ...styles.articleCover,
                      aspectRatio: article.coverRatio,
                    }}
                    loading="lazy"
                  />
                  <br />
                  <Link variant="h5" href={article.link} underline="hover">
                    {article.title}
                  </Link>
                  <Typography variant="subtitle1">
                    {"📅 " + article.date}
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      marginBottom: "16px",
                    }}
                  >
                    {article.isQuote ? (
                      <i>&quot;{article.blurb}&quot;</i>
                    ) : (
                      article.blurb
                    )}{" "}
                    {article.isQuote ? (
                      <Link href={article.link} underline="hover">
                        {" "}
                        […]
                      </Link>
                    ) : (
                      <Link href={article.link} underline="hover">
                        {" "}
                        [view article]{" "}
                      </Link>
                    )}
                  </Typography>
                  {article.relationship && (
                    <Box onClick={(e) => e.stopPropagation()}>
                      <Accordion
                        sx={{
                          boxShadow: "none",
                          "&:before": { display: "none" },
                        }}
                      >
                        <AccordionSummary
                          expandIcon={<ExpandMoreIcon />}
                          sx={{
                            padding: "0 8px",
                            minHeight: "40px !important",
                            "& .MuiAccordionSummary-content": {
                              margin: "8px 0 !important",
                            },
                          }}
                        >
                          <Typography variant="button" color="primary">
                            More details
                          </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ padding: "0 16px 16px" }}>
                          <Typography
                            variant="body2"
                            sx={{
                              color: "text.secondary",
                            }}
                          >
                            {article.relationship}
                          </Typography>
                        </AccordionDetails>
                      </Accordion>
                    </Box>
                  )}
                </Card>
              ))}
            </Box>
          </Box>
        </AccordionSummary>
        <AccordionDetails sx={{ padding: 0 }}>
          <CardContent sx={{ padding: 0 }}>
            <Box sx={styles.articles}>
              {articles.map((article) => (
                <Card raised key={article.id} sx={styles.article}>
                  <img
                    src={article.cover}
                    alt=""
                    style={styles.articleCover}
                    loading="lazy"
                  />
                  <br />
                  <Link variant="h5" href={article.link} underline="hover">
                    {article.title}
                  </Link>
                  <Typography variant="subtitle1">
                    {"📅 " + article.date}
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      marginBottom: "16px",
                    }}
                  >
                    {article.isQuote ? (
                      <i>&quot;{article.blurb}&quot;</i>
                    ) : (
                      article.blurb
                    )}{" "}
                    {article.isQuote ? (
                      <Link href={article.link} underline="hover">
                        {" "}
                        […]
                      </Link>
                    ) : (
                      <Link href={article.link} underline="hover">
                        {" "}
                        [view article]{" "}
                      </Link>
                    )}
                  </Typography>
                  {article.relationship && (
                    <Box onClick={(e) => e.stopPropagation()}>
                      <Accordion
                        sx={{
                          boxShadow: "none",
                          "&:before": { display: "none" },
                        }}
                      >
                        <AccordionSummary
                          expandIcon={<ExpandMoreIcon />}
                          sx={{
                            padding: "0 8px",
                            minHeight: "40px !important",
                            "& .MuiAccordionSummary-content": {
                              margin: "8px 0 !important",
                            },
                          }}
                        >
                          <Typography variant="button" color="primary">
                            Why is this relevant?
                          </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ padding: "0 16px 16px" }}>
                          <Typography
                            variant="body2"
                            sx={{
                              color: "text.secondary",
                            }}
                          >
                            {article.relationship}
                          </Typography>
                        </AccordionDetails>
                      </Accordion>
                    </Box>
                  )}
                </Card>
              ))}
            </Box>
          </CardContent>
        </AccordionDetails>
      </Accordion>
      <CardActions sx={{ justifyContent: "flex-end" }}>
        {links.map((link) => (
          <Tooltip title={"see my " + link.name} key={link.name} arrow>
            <IconButton aria-label={link.name} href={link.link} size="medium">
              <img
                src={
                  !isDarkTheme && link.imageDark ? link.imageDark : link.image
                }
                style={styles.cardActionIcon}
                alt={link.name + " button"}
              />
            </IconButton>
          </Tooltip>
        ))}
        <LikeButton likeType="card" likeName="news_card" />
      </CardActions>
    </Card>
  );
}

NewsCard.propTypes = {
  isDarkTheme: PropTypes.bool.isRequired,
};
