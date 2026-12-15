// ─────────────────────────────────────────────────────────────
//  EDIT THIS FILE to change the trailer text and colours.
//  (You can edit it directly on github.com from your iPhone.)
// ─────────────────────────────────────────────────────────────

export const VIDEO = {
  id: "TheatreTrailer",
  width: 1080,
  height: 1920,
  fps: 30,
  durationInSeconds: 40,
} as const;

export const TRAILER = {
  theatreName: "City Drama Theatre",
  presents: "presents",
  title: "The Last Curtain",
  subtitle: "A drama in two acts",
  quotes: [
    "“Every story deserves a stage.”",
    "“Some secrets only come out in the spotlight.”",
    "“Tonight, nothing will stay hidden.”",
  ],
  premiereLabel: "Premiere",
  dates: "March 14 · 15 · 16",
  venue: "Main Stage",
  callToAction: "Tickets on sale now",
  link: "link in bio",
} as const;

export const COLORS = {
  background: "#0b0507",
  curtain: "#7a0f1c",
  curtainDark: "#3d050c",
  gold: "#e8c36a",
  text: "#f7efe3",
} as const;
