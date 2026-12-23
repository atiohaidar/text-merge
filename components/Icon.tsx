import React from 'react';

const paths = {
  dots: <path d="M12 5h.01M12 12h.01M12 19h.01" strokeWidth="2.6" />,
  check: <path d="M20 6L9 17l-5-5" strokeWidth="2.6" />,
  undo: <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5" />,
  back: <path d="M19 12H5M12 19l-7-7 7-7" />,
};

export const Icon: React.FC<{ name: keyof typeof paths }> = ({ name }) => (
  <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>
);
