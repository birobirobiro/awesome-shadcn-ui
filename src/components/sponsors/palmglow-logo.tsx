import * as React from "react";

interface PalmglowLogoProps {
  className?: string;
}

function PalmglowLogo({ className = "w-5 h-5" }: PalmglowLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <image href="/sponsors/palmglow.svg" width="64" height="64" />
    </svg>
  );
}

export default PalmglowLogo;
