import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const strokeProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export const ReedAiMark = ({
  className,
}: {
  className?: string;
}) => (
  <svg
    viewBox="0 0 36 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M0 5H36V27C36 27.5523 35.5523 28 35 28H1C0.447716 28 0 27.5523 0 27V5Z"
      fill="#032AA4"
    />
    <path
      d="M0 1C0 0.447715 0.447716 0 1 0H8C8.55228 0 9 0.447715 9 1V7H0V1Z"
      fill="#032AA4"
    />
    <path
      d="M5 16.5C5 14.0147 7.01472 12 9.5 12C11.9853 12 14 14.0147 14 16.5C14 18.9853 11.9853 21 9.5 21C7.01472 21 5 18.9853 5 16.5Z"
      fill="white"
    />
    <path
      d="M23 16.5C23 14.0147 25.0147 12 27.5 12C29.9853 12 32 14.0147 32 16.5C32 18.9853 29.9853 21 27.5 21C25.0147 21 23 18.9853 23 16.5Z"
      fill="white"
    />
    <path
      d="M27 1C27 0.447715 27.4477 0 28 0H35C35.5523 0 36 0.447715 36 1V7H27V1Z"
      fill="#032AA4"
    />
  </svg>
);

export const PlayIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <path d="M8 5.5v13l10.5-6.5L8 5.5Z" fill="currentColor" />
  </svg>
);

export const PauseIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <rect x="7" y="5" width="3.5" height="14" rx="1" fill="currentColor" />
    <rect x="13.5" y="5" width="3.5" height="14" rx="1" fill="currentColor" />
  </svg>
);

export const CloseIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...strokeProps} {...props}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const SkipBackIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...strokeProps} {...props}>
    <path d="M4 5v5h5" />
    <path d="M5.5 10a8 8 0 1 1 1.8 8.3" />
    <text
      x="12"
      y="15.5"
      textAnchor="middle"
      fontSize="7"
      fontWeight="600"
      fill="currentColor"
      stroke="none"
    >
      5
    </text>
  </svg>
);

export const SkipForwardIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...strokeProps} {...props}>
    <path d="M20 5v5h-5" />
    <path d="M18.5 10a8 8 0 1 0-1.8 8.3" />
    <text
      x="12"
      y="15.5"
      textAnchor="middle"
      fontSize="7"
      fontWeight="600"
      fill="currentColor"
      stroke="none"
    >
      5
    </text>
  </svg>
);

export const VolumeIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...strokeProps} {...props}>
    <path d="M4 10v4h3l4 3.5v-11L7 10H4Z" />
    <path d="M15 9.5a3.5 3.5 0 0 1 0 5" />
    <path d="M17.5 7a7 7 0 0 1 0 10" />
  </svg>
);

export const VolumeOffIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...strokeProps} {...props}>
    <path d="M4 10v4h3l4 3.5v-11L7 10H4Z" />
    <path d="m15 10 5 5M20 10l-5 5" />
  </svg>
);

export const DownloadIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...strokeProps} {...props}>
    <path d="M12 4v11" />
    <path d="M7.5 10.5 12 15l4.5-4.5" />
    <path d="M5 20h14" />
  </svg>
);

export const ShieldIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...strokeProps} {...props}>
    <path d="M12 3.5 19 6v5.4c0 4.3-2.8 7.5-7 9.1-4.2-1.6-7-4.8-7-9.1V6l7-2.5Z" />
    <path d="m9 12 2.1 2.1L15.2 10" />
  </svg>
);

export const KeyboardIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...strokeProps} {...props}>
    <rect x="3" y="6" width="18" height="12" rx="2.5" />
    <path d="M7 10h.01M10.5 10h.01M14 10h.01M17.5 10h.01M8 14h8" />
  </svg>
);

export const HistoryIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...strokeProps} {...props}>
    <path d="M4 5v5h5" />
    <path d="M5.2 10A8 8 0 1 1 7 18" />
    <path d="M12 8v4.3l2.8 1.7" />
  </svg>
);

export const WaveIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...strokeProps} {...props}>
    <path d="M4 12v0M7 9v6M10 5.5v13M13 7.5v9M16 4.5v15M19 9.5v5" />
  </svg>
);

export const CheckIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...strokeProps} {...props}>
    <path d="m5 12.5 4.3 4.3L19 7" />
  </svg>
);

export const ArrowUpRightIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...strokeProps} {...props}>
    <path d="M7 17 17 7" />
    <path d="M8 7h9v9" />
  </svg>
);
