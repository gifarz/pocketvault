import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#120D0B",
          borderRadius: 40,
          border: "4px solid rgba(255, 59, 34, 0.4)",
        }}
      >
        <div
          style={{
            width: 108,
            height: 92,
            borderRadius: 20,
            border: "8px solid #F4EFEA",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: "9999px",
              border: "7px solid #F4EFEA",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: "9999px",
                background: "#FF3B22",
              }}
            />
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
