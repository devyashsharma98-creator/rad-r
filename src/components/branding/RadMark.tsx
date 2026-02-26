type RadMarkProps = {
  className?: string;
};

export const RadMark = ({ className }: RadMarkProps) => {
  return (
    <svg
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="RAD Room mark"
      role="img"
      className={className}
    >
      <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="8" />
      <path d="M28 38 H58 V46 H48 V74 H40 V46 H28 Z" fill="currentColor" />
      <rect x="64" y="38" width="8" height="8" fill="currentColor" />
    </svg>
  );
};

