import PropTypes from "prop-types";
import { useTheme } from "@mui/material/styles";

const size = { width: "1.3em", height: "1.3em", verticalAlign: "-0.3em" };

// A toolbox, for the Toolbox team.
export function WorkArt() {
  const { info, secondary } = useTheme().palette;
  return (
    <svg viewBox="0 0 32 32" style={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden>
      <path d="M11 10.5V8a2.5 2.5 0 0 1 2.5-2.5h5A2.5 2.5 0 0 1 21 8v2.5" />
      <path d="M3 17.5V13a2.5 2.5 0 0 1 2.5-2.5h21A2.5 2.5 0 0 1 29 13v4.5z" fill={info.main} fillOpacity="0.25" />
      <path d="M4 17.5h24V25a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />
      <rect x="13.2" y="15" width="5.6" height="5" rx="1" fill={secondary.main} stroke="none" />
    </svg>
  );
}

// Looks like the card's 3D stack with a layer picked.
export function TechStackArt() {
  const { info, secondary } = useTheme().palette;
  return (
    <svg viewBox="0 0 32 32" style={size} strokeWidth="1.6" strokeLinejoin="round" fillOpacity="0.25" aria-hidden>
      {[24.5, 16, 7.5].map((y) => {
        const color = y === 7.5 ? secondary.main : info.main;
        return <path key={y} d={`M16 ${y - 5.6}l13 5.6-13 5.6-13-5.6z`} fill={color} stroke={color} />;
      })}
    </svg>
  );
}

export function NewsArt() {
  const { info, secondary } = useTheme().palette;
  return (
    <svg viewBox="0 0 32 32" style={size} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M26 27H6a3 3 0 0 1-3-3V6.5A1.5 1.5 0 0 1 4.5 5h17A1.5 1.5 0 0 1 23 6.5V24a3 3 0 0 0 6 0V12.5a1.5 1.5 0 0 0-1.5-1.5H25" />
      <path d="M6.5 9h13" stroke={secondary.main} strokeWidth="2.4" strokeLinecap="round" />
      <g fill={info.main} stroke="none">
        <path d="M6.3 19.3c0-1.7.6-2.4 2-2.7l1.3-.3c1-1.7 2.2-2.8 4-2.8 2.2 0 3.6 1.3 4.7 3 1.2.3 1.6 1 1.6 2.8h-1.4a1.7 1.7 0 0 0-3.4 0h-3.9a1.7 1.7 0 0 0-3.4 0z" />
        <circle cx="9.5" cy="19.5" r="1.2" />
        <circle cx="16.8" cy="19.5" r="1.2" />
      </g>
      <path d="M6.8 23.7h12.4" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}

// An open envelope, for an inbox that's always open.
export function ContactArt() {
  const { info, secondary } = useTheme().palette;
  return (
    <svg viewBox="0 0 32 32" style={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden>
      <path d="M3 15l13 7.4L29 15v10.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill={info.main} fillOpacity="0.25" />
      <path d="M3 15l5-3.5M29 15l-5-3.5M8 17.8V5.5A1.5 1.5 0 0 1 9.5 4h13A1.5 1.5 0 0 1 24 5.5v12.3" />
      <path d="M12 9h8M12 13h5" stroke={secondary.main} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function MicArt() {
  const { info, secondary } = useTheme().palette;
  return (
    <svg viewBox="0 0 32 32" style={size} fill="none" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
      <rect x="11" y="3" width="10" height="16" rx="5" fill={info.main} fillOpacity="0.25" stroke={info.main} />
      <path d="M11.5 9h9M11.5 13h9" stroke={info.main} />
      <path d="M7 15a9 9 0 0 0 18 0M16 24v5M11 29h10" stroke={secondary.main} />
    </svg>
  );
}

export function CalendarArt({ date }) {
  const { secondary } = useTheme().palette;
  return (
    <svg viewBox="0 0 24 24" style={{ ...size, marginRight: "0.4em" }} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <rect x="3" y="4" width="18" height="17" rx="2.5" />
      <path d="M3.7 8V6.5a1.8 1.8 0 0 1 1.8-1.8h13a1.8 1.8 0 0 1 1.8 1.8V8z" fill={secondary.main} stroke={secondary.main} />
      <path d="M8 2.5v3M16 2.5v3" strokeLinecap="round" />
      <text x="12" y="18" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="currentColor" stroke="none">
        {new Date(date).getDate()}
      </text>
    </svg>
  );
}

CalendarArt.propTypes = {
  date: PropTypes.string.isRequired,
};

// The game's Cybercab from the side. Without the visible overflow, browsers cut off the bottom of the wheels.
export function RobotaxiArt() {
  return (
    <svg
      viewBox="0 0 48 16.5"
      style={{ width: "2.4em", height: "0.825em", verticalAlign: "-0.06em", overflow: "visible" }}
      aria-hidden
    >
      <path d="M0 11.7v1.4c0 1 1.2 1.6 2.6 1.6h32.7l11.5-1.3c.4 0 .6-.3.7-.7l.5-2.5z" fill="#171b20" />
      <path
        d="M0 12.4v-2.1C0 8.9.6 8.4 2.3 7.7 4.6 6.6 7 5.3 12 5.2 15.6 2.7 18.4.2 24 .2c7.6 0 14.9 3.1 19.8 4.5 1.3.4 2.5.6 3.7.8v4.8z"
        fill="#d0b27c"
      />
      <path d="M13.6 5.4C16.8 3.1 19.4 1.2 24 1.2c4.6 0 8.6 1 12.4 2.1-3.8 1.4-14.8 1.8-22.8 2.1z" fill="#171b20" />
      {[6.9, 39.9].map((x) => (
        <circle key={x} cx={x} cy="12" r="3.9" fill="#e2cda3" stroke="#171b20" strokeWidth="1.2" />
      ))}
    </svg>
  );
}
