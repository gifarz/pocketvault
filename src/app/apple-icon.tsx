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
          background:
            "radial-gradient(circle at 50% 50%, rgba(255,59,34,0.24) 0%, #120D0B 62%, #090706 100%)",
          borderRadius: 42,
          border: "5px solid rgba(255, 107, 74, 0.55)",
          position: "relative",
        }}
      >
        {/* Outer Chamfered Vault Ring */}
        <div
          style={{
            width: 112,
            height: 112,
            borderRadius: 28,
            border: "7px solid #E6C3A0",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          {/* Inner Precision Dial */}
          <div
            style={{
              width: 66,
              height: 66,
              borderRadius: "9999px",
              border: "6px solid #F4EFEA",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Glowing Redshift Core */}
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: "9999px",
                background:
                  "radial-gradient(circle at 35% 35%, #FF8A65 0%, #FF3B22 60%, #C41E0A 100%)",
              }}
            />
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
