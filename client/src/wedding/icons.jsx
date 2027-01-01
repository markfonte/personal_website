import { createSvgIcon } from "@mui/material";

export const RingsIcon = createSvgIcon(
  <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
    <circle cx="8" cy="15" r="5.5" />
    <circle cx="16" cy="15" r="5.5" />
    <path d="M6.2 3.5h3.6l1.7 2.3L8 9.3 4.5 5.8z" />
  </g>,
  "Rings",
);

export const CrownIcon = createSvgIcon(<path d="M5 19h14v2H5zM2.5 7l5 4L12 4l4.5 7 5-4-2 10h-15z" />, "Crown");
