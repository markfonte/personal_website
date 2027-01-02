import { Box } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import spotifyLogoLight from "../static/logos/spotify_logo_light.svg";
import spotifyLogoDark from "../static/logos/spotify_logo_dark.svg";

// White in light mode, because Spotify only allows its green logo on pure white.
export const songPanel = {
  border: 1,
  borderColor: "divider",
  borderRadius: "4px",
  backgroundColor: (theme) => (theme.palette.mode === "light" ? "common.white" : "transparent"),
};

const styles = {
  // Spotify's rules: at least 70px wide, with clear space around it of half the icon's height.
  logo: {
    display: "block",
    width: "76px",
    height: "21px",
  },
  greenLogo: {
    backgroundColor: "common.white",
    boxShadow: (theme) => `0 0 0 11px ${theme.palette.common.white}`,
  },
};

// Spotify only allows its green logo on pure black or white, so light mode puts white
// behind it, out to the clear space the logo needs, and dark mode gets the white logo.
export default function SpotifyLogo() {
  const isDark = useTheme().palette.mode === "dark";
  return (
    <Box
      component="img"
      src={isDark ? spotifyLogoDark : spotifyLogoLight}
      alt="Spotify"
      sx={[styles.logo, !isDark && styles.greenLogo]}
    />
  );
}
