import PropTypes from "prop-types";
import { Box, Button, Link, Typography } from "@mui/material";
import { DirectionsOutlined } from "@mui/icons-material";
import { weddingPhotoUrl } from "./api.js";
import AppListing, { appShape } from "./AppListing.jsx";
import { PageLink } from "./PageButton.jsx";
import { bordered } from "./styles.js";

const styles = {
  card: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
    ...bordered,
    overflow: "hidden",
    textAlign: "left",
  },
  withPhoto: {
    display: { md: "grid" },
    gridTemplate: '"text media" auto "text actions" 1fr / 1fr 320px',
  },
  photo: {
    gridArea: "media",
    display: "block",
    width: "100%",
    aspectRatio: { xs: "5 / 2", md: "16 / 9" },
    maxHeight: "180px",
    objectFit: "cover",
  },
  // Makes room for both an app and buttons below it.
  shortPhoto: {
    aspectRatio: { md: "5 / 2" },
  },
  text: {
    gridArea: "text",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    maxWidth: { md: "560px" },
    padding: { xs: "16px", sm: "24px" },
  },
  heading: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "8px 12px",
  },
  chips: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    "&:empty": { display: "none" },
  },
  title: {
    fontSize: "1.8rem",
    lineHeight: 1.2,
    textWrap: "balance",
    outline: "none",
  },
  row: {
    display: "flex",
    gap: "12px",
    "& > svg": { marginTop: "2px", color: "secondary.main" },
  },
  lines: {
    whiteSpace: "pre-line",
  },
  address: {
    display: "inline-block",
    whiteSpace: "pre-line",
    textWrap: "balance",
  },
  // Keeps a short link on one line.
  rowLink: {
    display: "inline-block",
  },
  actions: {
    gridArea: "actions",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    padding: { xs: "0 16px 16px", sm: "0 24px 24px", md: "16px" },
    "img + &": { paddingTop: "16px" },
  },
  buttons: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    "& > .MuiButton-root": { flex: 1, minWidth: "auto", minHeight: "44px", paddingX: "8px", whiteSpace: "nowrap" },
  },
};

export const linkShape = PropTypes.shape({ label: PropTypes.string.isRequired, url: PropTypes.string.isRequired });

export function CardRow({ Icon, link, children }) {
  return (
    <Box sx={styles.row}>
      <Icon />
      {typeof children === "string" ? (
        <Typography sx={styles.lines}>
          {children}
          {link ? <> <Box component="span" sx={styles.rowLink}><PageLink to={link.url}>{link.label}</PageLink></Box></> : null}
        </Typography>
      ) : <div>{children}</div>}
    </Box>
  );
}

CardRow.propTypes = {
  Icon: PropTypes.elementType.isRequired,
  // A page on this site, linked at the end of a text row.
  link: linkShape,
  children: PropTypes.node.isRequired,
};

export function AddressLink({ address, href }) {
  return (
    <Link color="secondary" href={href} sx={styles.address}>
      {address.replace(", ", ",\n")}
    </Link>
  );
}

AddressLink.propTypes = {
  address: PropTypes.string.isRequired,
  href: PropTypes.string.isRequired,
};

export default function PhotoCard({
  title,
  titleComponent,
  titleRef,
  photo,
  photoPosition,
  chips,
  directions,
  link,
  app,
  children,
}) {
  const hasButtons = Boolean(directions || link);
  return (
    <Box sx={[styles.card, Boolean(photo) && styles.withPhoto]}>
      <Box sx={styles.text}>
        <Box sx={styles.heading}>
          <Typography
            ref={titleRef}
            tabIndex={titleRef ? -1 : undefined}
            variant="h4"
            component={titleComponent}
            sx={styles.title}
          >
            {title}
          </Typography>
          {chips ? <Box sx={styles.chips}>{chips}</Box> : null}
        </Box>
        {children}
      </Box>
      {photo ? (
        <Box
          component="img"
          src={weddingPhotoUrl(photo)}
          alt=""
          style={{ objectPosition: photoPosition }}
          sx={[styles.photo, Boolean(app) && hasButtons && styles.shortPhoto]}
        />
      ) : null}
      {app || hasButtons ? (
        <Box sx={styles.actions}>
          {app ? <AppListing app={app} /> : null}
          {hasButtons ? (
            <Box sx={styles.buttons}>
              {directions ? (
                <Button variant="contained" color="secondary" startIcon={<DirectionsOutlined />} href={directions}>
                  Directions
                </Button>
              ) : null}
              {link ? (
                <Button variant="outlined" color="secondary" href={link.url}>{link.label}</Button>
              ) : null}
            </Box>
          ) : null}
        </Box>
      ) : null}
    </Box>
  );
}

PhotoCard.propTypes = {
  title: PropTypes.string.isRequired,
  titleComponent: PropTypes.string.isRequired,
  // For moving focus to the title.
  titleRef: PropTypes.shape({ current: PropTypes.object }),
  photo: PropTypes.string,
  // The part to keep where the card crops the photo, like "top". It's the middle without one.
  photoPosition: PropTypes.string,
  chips: PropTypes.node,
  directions: PropTypes.string,
  link: linkShape,
  app: appShape,
  children: PropTypes.node,
};
