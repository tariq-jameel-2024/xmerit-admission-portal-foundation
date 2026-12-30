import { ImageResponse } from "next/og";

export const size = {
  width: 32,
  height: 32,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#121314",
          borderRadius: 7,
        }}
      >
        <svg
          width="24"
          height="17"
          viewBox="0 0 64 44"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M4 40L23 10L30 21L25.5 28L23 24L13 40H4Z" fill="#F3F4F6" />
          <path d="M39 22L51 40H42.5L34.5 28L39 22Z" fill="#F3F4F6" />
          <path d="M20 40L44 4H53.5L29.5 40H20Z" fill="#109868" />
          <path d="M25 10H33.5L40 20L35.5 26.5L25 10Z" fill="#109868" />
          <path d="M32 31L36.5 24.5L41 39.8H33L32 31Z" fill="#109868" />
        </svg>
      </div>
    ),
    {
      ...size,
    },
  );
}
