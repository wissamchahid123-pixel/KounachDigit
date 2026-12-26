import React from 'react';

interface KounachLogoProps {
  className?: string;
}

export const KounachLogo: React.FC<KounachLogoProps> = ({ className = 'w-10 h-10' }) => {
  return (
    <img
      src="/kounach-logo.jpg"
      alt="Kounach Digital"
      className={`${className} rounded-xl object-cover shrink-0`}
    />
  );
};
