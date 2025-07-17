import React from 'react';

function FilePdf({ size = 24, className = "", ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`lucide lucide-file-type-pdf ${className}`}
      {...props}
    >
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 15h6" />
      <path d="M6 11h1" />
      <path d="M6 15h1" />
    </svg>
  );
}

export default FilePdf; 