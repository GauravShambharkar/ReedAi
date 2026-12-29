import { cn } from "../../../../utils/cn.util";

interface ReedAiLogoProps {
  className?: string;
}

export const ReedAiLogo = ({ className }: ReedAiLogoProps) => (
  <svg
    viewBox="0 0 36 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={cn("h-7 w-9 shrink-0", className)}
  >
    <path
      d="M0 5H36V27C36 27.5523 35.5523 28 35 28H1C0.447716 28 0 27.5523 0 27V5Z"
      fill="#032AA4"
    />
    <path
      d="M0 1C0 0.447715 0.447715 0 1 0H8C8.55228 0 9 0.447715 9 1V7H0V1Z"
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
