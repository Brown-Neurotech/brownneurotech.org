import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

// Link-preview card for every route (child routes inherit it). Twitter/X reuses it.
export const alt = `${SITE.name}: ${SITE.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PAPER = "#FCFDFF";
const INK = "#15191F";
const COBALT = "#144B9B";
const SITE_IDLE = "#DEEBFA";
const RULE = "#DCE4EE";

const GRID = 10;
const CELL = 24;
const GAP = 14;

/** Same deterministic scatter each build: which electrode sites are "online". */
function online(index: number) {
  const value = Math.sin(index * 12.9898 + 4.1) * 43758.5453;
  return value - Math.floor(value) > 0.42;
}

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          justifyContent: "space-between",
          backgroundColor: PAPER,
          // Engineering-paper grid, as on the site's hero.
          backgroundImage: `linear-gradient(${RULE} 1px, transparent 1px), linear-gradient(90deg, ${RULE} 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
          padding: 72,
          color: INK,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 620,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 20,
              letterSpacing: 3,
              textTransform: "uppercase",
              color: COBALT,
            }}
          >
            Brown University · Student organization
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                fontSize: 122,
                fontWeight: 600,
                lineHeight: 0.92,
                letterSpacing: -6,
              }}
            >
              <span>Brown</span>
              <span>Neurotech.</span>
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 34,
                fontSize: 30,
                lineHeight: 1.35,
                color: "#414C58",
              }}
            >
              Students building brain-computer interfaces, from the first recorded
              signal to a working decoder.
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "flex-end",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              width: GRID * CELL + (GRID - 1) * GAP,
              gap: GAP,
            }}
          >
            {Array.from({ length: GRID * GRID }, (_, index) => (
              <div
                key={index}
                style={{
                  width: CELL,
                  height: CELL,
                  backgroundColor: online(index) ? COBALT : SITE_IDLE,
                }}
              />
            ))}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 26,
              fontSize: 17,
              letterSpacing: 2.5,
              textTransform: "uppercase",
              color: "#7B8794",
            }}
          >
            10 × 10 microelectrode array
          </div>
        </div>
      </div>
    ),
    size,
  );
}
