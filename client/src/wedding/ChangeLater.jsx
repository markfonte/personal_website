import { Typography } from "@mui/material";

// Some guests hold off until they're certain, so this is there before they answer.
export default function ChangeLater() {
  return (
    <Typography variant="body2" color="text.secondary" sx={{ textWrap: "balance" }}>
      Not sure yet? You can always change your RSVP.
    </Typography>
  );
}
