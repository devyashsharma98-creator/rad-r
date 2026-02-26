type RadMarkProps = {
  className?: string;
};

export const RadMark = ({ className }: RadMarkProps) => {
  return (
   <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-label="RAD Room mark" role="img" className={className ?? "h-9 w-9 md:h-10 md:w-10 mx-auto text-black dark:text-white"}><circle cx="50" cy="67" r="38" fill="none" stroke="currentColor" strokeWidth="12"></circle><path d="M27 48 H70 H55 V95 H44 V59 H27 " fill="currentColor"></path><rect x="60" y="48" width="8" height="12" fill="currentColor"></rect><text x="90" y="30" fill="currentColor" fontSize="11" fontWeight="700">TM</text></svg>
  );
};
