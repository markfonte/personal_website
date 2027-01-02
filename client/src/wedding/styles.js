import { alpha } from "@mui/material/styles";

export { bordered, focusRing } from "../shared/styles.js";

export const tint = (amount) => ({ palette }) => alpha(palette.secondary.main, amount);
