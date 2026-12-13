interface IconProps {
  className?: string;
}

export function PauseIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect
        x="5.5"
        y="4.5"
        width="4.8"
        height="15"
        rx="2"
        fill="#2da69a"
        stroke="#182b45"
        strokeWidth="2.2"
      />
      <rect
        x="13.7"
        y="4.5"
        width="4.8"
        height="15"
        rx="2"
        fill="#2da69a"
        stroke="#182b45"
        strokeWidth="2.2"
      />
    </svg>
  );
}

export function PlayTriangleIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M7 5.2L19.5 12L7 18.8V5.2Z"
        fill="currentColor"
        stroke="#182b45"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TrophyIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M7 4.5H17V10C17 12.9 14.8 15 12 15C9.2 15 7 12.9 7 10V4.5Z"
        fill="#ffd166"
        stroke="#182b45"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M7 6.5H4.5C4.5 9.2 5.4 10.8 7.3 11.2M17 6.5H19.5C19.5 9.2 18.6 10.8 16.7 11.2"
        stroke="#182b45"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M12 15V18.5M8.5 19.5H15.5"
        stroke="#182b45"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function RestartIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M19.5 12A7.5 7.5 0 1 1 17.2 6.6"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M17.5 3.5V7.5H13.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
