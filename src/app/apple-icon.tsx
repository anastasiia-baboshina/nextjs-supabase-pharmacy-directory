import { ImageResponse } from "next/og";
import { ICON_CROSS, ICON_TILE } from "@/components/brand-logos";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** iOS home-screen icon: the same deep-teal tile with the green cross. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: ICON_TILE }}>
        <svg width="120" height="120" viewBox="0 0 24 24">
          <path fill={ICON_CROSS} d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z" />
        </svg>
      </div>
    ),
    size,
  );
}
