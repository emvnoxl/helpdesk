import { useId } from "react";
import { useTheme } from "./theme";

/** WHICH LOGO THE APP SHOWS. "classic" = the original Fortress Oil & Gas Solutions logo (three outlined boxes + FORTRESS HELPDESK wordmark with a headset, drawn as SVG paths so it is sharp at any size; `logo-lockup-light.svg` / `logo-lockup-dark.svg`).
 *  "new" = the redesigned Fortress Oil & Gas Helpdesk logo (boxes behind a speech bubble; `logo-*.svg`), kept here until it is approved.
 *  To switch, change this one word here, copy the favicon files from `src/web/public/brand-new/` over the ones in `public/` (favicon.svg/.ico/png, apple-touch-icon, android-chrome), AND `LOGO_STYLE` in `src/server/emailLogo.ts` (the emails), then rebuild. */
export const LOGO_STYLE: "classic" | "new" = "classic";

/** Helpdesk logo: the Fortress Oil & Gas mark with the wordmark beside it, as SVG so it stays sharp at any size.
 *  With no `theme` it follows the app's light/dark mode (white wordmark on dark, navy on light).
 *  Pass `theme` for a logo that sits on an always-dark bar (e.g. the portal header). */
export function Logo({ theme, className = "h-10" }: { theme?: "light" | "dark"; className?: string }) {
  const { mode } = useTheme();
  const t = theme ?? mode;
  const classic = LOGO_STYLE === "classic";
  return (
    <img
      src={classic ? (t === "dark" ? "/logo-lockup-dark.svg" : "/logo-lockup-light.svg") : t === "dark" ? "/logo-dark.svg" : "/logo-light.svg"}
      alt={classic ? "Fortress Helpdesk" : "Fortress Oil & Gas Helpdesk"}
      width={classic ? 1112 : 680}
      height={classic ? 300 : 217}
      className={`${className} w-auto select-none`}
      draggable={false}
    />
  );
}

const BUBBLE = "M35 6h14a9 9 0 0 1 9 9v14a9 9 0 0 1-9 9H40l-9 7v-7.6C28 36.2 26 33 26 29V15a9 9 0 0 1 9-9z";

/** The mark on its own (two rounded squares behind a red speech bubble with an oil drop), for large decorative use.
 *  `onDark` uses the slightly brighter green and red that read better on a dark background. Every instance gets its own mask id. */
export function BrandMark({ className = "", onDark = false }: { className?: string; onDark?: boolean }) {
  const id = "bm" + useId().replace(/[^a-zA-Z0-9]/g, "");
  if (LOGO_STYLE === "classic") {
    // the original mark: three outlined boxes stepping up, green, amber, red
    return (
      <svg viewBox="0 0 53 53" className={className} aria-hidden>
        <g fill="none" strokeWidth="5" strokeLinejoin="round">
          <rect x="5.5" y="18.5" width="17" height="29" rx="3.5" stroke={onDark ? "#00B862" : "#00A859"} />
          <rect x="18.5" y="12.5" width="16" height="29" rx="3.5" stroke="#FFB400" />
          <rect x="30.5" y="5.5" width="17" height="29" rx="3.5" stroke={onDark ? "#F23C43" : "#EE3239"} />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="-2 -2 120.08 104" className={className} aria-hidden>
      <g transform="translate(-3.518 -9.045) scale(2.01005)">
        <mask id={id} maskUnits="userSpaceOnUse" x="-10" y="-10" width="84" height="84">
          <rect x="-10" y="-10" width="84" height="84" fill="#fff" />
          <path d={BUBBLE} fill="#000" stroke="#000" strokeWidth="3" strokeLinejoin="round" />
        </mask>
        <g mask={`url(#${id})`} fill="none" strokeWidth="4.5">
          <rect x="4" y="24" width="28" height="28" rx="8" stroke={onDark ? "#00B862" : "#00A859"} />
          <rect x="14" y="15" width="28" height="28" rx="8" stroke="#FFB400" />
        </g>
        <path d={BUBBLE} fill={onDark ? "#F23C43" : "#EE3239"} />
        <path d="M42 14.5c-2.6 3.1-4.6 5.8-4.6 8.3a4.6 4.6 0 0 0 9.2 0c0-2.5-2-5.2-4.6-8.3z" fill="#fff" />
      </g>
    </svg>
  );
}
