import PropTypes from "prop-types";
import { Box, Button, Link, Typography } from "@mui/material";
import { DirectionsOutlined } from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import { weddingPhotoUrl } from "./api.js";
import { Rose } from "./Ornament.jsx";
import { PageLink } from "./PageButton.jsx";

const styles = {
  card: {
    display: { xs: "flex", md: "grid" },
    flexDirection: "column",
    gridTemplate: '"media text" 1fr "buttons text" auto / 56% 1fr',
    height: "100%",
    border: 1,
    borderColor: "divider",
    borderRadius: "12px",
    overflow: "hidden",
    textAlign: "left",
  },
  media: {
    position: "relative",
    gridArea: "media",
  },
  photo: {
    display: "block",
    width: "100%",
    height: { md: "100%" },
    aspectRatio: "16 / 9",
    objectFit: "cover",
  },
  shortPhoto: {
    aspectRatio: { xs: "5 / 2", md: "16 / 9" },
    // Keeps the roses clear of the chips.
    "& > svg": { transform: { xs: "translateY(14px) scale(0.75)", md: "none" } },
  },
  roses: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "secondary.main",
    background: ({ palette }) => {
      const tint = (amount) => alpha(palette.secondary.main, amount);
      return `linear-gradient(135deg, ${tint(0.06)}, ${tint(0.24)})`;
    },
    "& > :not(:nth-of-type(2))": { opacity: 0.45 },
  },
  chips: {
    position: "absolute",
    top: "12px",
    left: "12px",
    display: "flex",
    gap: "8px",
    "& > .MuiChip-root": { backgroundColor: "background.paper" },
  },
  credit: {
    position: "absolute",
    right: 0,
    bottom: 0,
    padding: "2px 8px",
    borderTopLeftRadius: "6px",
    color: "common.white",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    textDecorationColor: "inherit",
  },
  text: {
    gridArea: "text",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    gap: "12px",
    padding: { xs: "16px", sm: "24px", md: "16px 24px" },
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
    textWrap: "pretty",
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
  buttons: {
    gridArea: "buttons",
    display: "flex",
    gap: "8px",
    padding: { xs: "0 16px 16px", sm: "0 24px 24px", md: "24px" },
    "& > *": { flex: 1, minHeight: "44px", textAlign: "center" },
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

export function Credit({ label, url }) {
  return <Link variant="caption" href={url} sx={styles.credit}>{label}</Link>;
}

Credit.propTypes = {
  label: PropTypes.string.isRequired,
  url: PropTypes.string.isRequired,
};

export default function PhotoCard({
  title,
  titleComponent,
  titleRef,
  photo,
  shortPhoto = false,
  photoCredit,
  chips,
  directions,
  link,
  children,
}) {
  return (
    <Box sx={styles.card}>
      <Box sx={styles.media}>
        {photo ? (
          <Box
            component="img"
            src={weddingPhotoUrl(photo)}
            alt=""
            sx={[styles.photo, shortPhoto && styles.shortPhoto]}
          />
        ) : (
          <Box sx={[styles.photo, shortPhoto && styles.shortPhoto, styles.roses]}>
            <Rose size={64} />
            <Rose size={112} />
            <Rose size={64} />
          </Box>
        )}
        {chips ? <Box sx={styles.chips}>{chips}</Box> : null}
        {photoCredit ? (
          <Credit {...photoCredit} />
        ) : null}
      </Box>
      <Box sx={styles.text}>
        <Typography
          ref={titleRef}
          tabIndex={titleRef ? -1 : undefined}
          variant="h4"
          component={titleComponent}
          sx={styles.title}
        >
          {title}
        </Typography>
        {children}
      </Box>
      {directions || link ? (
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
  );
}

PhotoCard.propTypes = {
  title: PropTypes.string.isRequired,
  titleComponent: PropTypes.string.isRequired,
  // For moving focus to the title.
  titleRef: PropTypes.shape({ current: PropTypes.object }),
  photo: PropTypes.string,
  // Leaves room for what's below the card on phones.
  shortPhoto: PropTypes.bool,
  photoCredit: linkShape,
  chips: PropTypes.node,
  directions: PropTypes.string,
  link: linkShape,
  children: PropTypes.node,
};
