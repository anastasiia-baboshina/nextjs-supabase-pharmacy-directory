import type { ComponentProps } from "react";

/**
 * Simplified marks for the two map services we link to / embed. Brand colours are fixed by the brands,
 * so this is the one file allowed to use raw colours (see tests/design-tokens.test.ts).
 */
export function GoogleMapsLogo(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <defs>
        <clipPath id="gm-pin">
          <path d="M12 1.5a7.5 7.5 0 0 0-7.5 7.5c0 5.6 6.2 11.6 7 12.4a.7.7 0 0 0 1 0c.8-.8 7-6.8 7-12.4A7.5 7.5 0 0 0 12 1.5Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#gm-pin)">
        <rect x="3" y="0" width="18" height="24" fill="#EA4335" />
        <path d="M3 0h9L3 12Z" fill="#4285F4" />
        <path d="M3 9v8l9 7 -3-9Z" fill="#34A853" />
        <path d="M21 8v10l-9 6 4-12Z" fill="#FBBC04" />
      </g>
      <circle cx="12" cy="9" r="2.8" fill="#fff" />
    </svg>
  );
}

export function OpenStreetMapLogo(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="10.5" fill="#7EBC6F" stroke="#4F8A43" strokeWidth="1.5" />
      <path d="M12 5.5a4.2 4.2 0 0 0-4.2 4.2c0 3 4.2 8 4.2 8s4.2-5 4.2-8A4.2 4.2 0 0 0 12 5.5Z" fill="#fff" stroke="#4F8A43" strokeWidth="1.2" />
      <circle cx="12" cy="9.7" r="1.5" fill="#4F8A43" />
    </svg>
  );
}
