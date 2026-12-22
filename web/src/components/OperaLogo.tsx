import React from 'react';

interface OperaLogoProps {
  variant?: 'dark' | 'light';
  iconOnly?: boolean;
  className?: string;
}

/**
 * Official OPERA BIO · MEDICAL AESTHETICS Vector Identity:
 * Faithfully reproduces the brand wordmark with its signature segmented orbital "O"
 * and tracked-caps "MEDICAL AESTHETICS" subtitle in crisp scalable vector.
 */
export const OperaLogo: React.FC<OperaLogoProps> = ({
  variant = 'dark',
  iconOnly = false,
  className = '',
}) => {
  const mainInk = variant === 'dark' ? '#FFFFFF' : '#062A44';
  const subInk = variant === 'dark' ? 'rgba(197, 220, 240, 0.85)' : '#3E6280';
  const accentInk = variant === 'dark' ? '#63B3ED' : '#1C6BA0';

  if (iconOnly) {
    return (
      <svg
        width="34"
        height="34"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Opera Bio"
        className={`shrink-0 ${className}`}
      >
        {/* Signature segmented orbital "O" from official OPERA BIO wordmark */}
        <path
          d="M 20 5 A 15 15 0 1 0 35 20"
          stroke={mainInk}
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <path
          d="M 24.8 5.8 A 15 15 0 0 1 34.2 15.2"
          stroke={accentInk}
          strokeWidth="3.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <div className={`inline-flex flex-col select-none leading-none ${className}`}>
      <div className="flex items-center">
        <span
          style={{ color: mainInk }}
          className="font-display text-[19px] font-semibold tracking-[0.14em] sm:text-[22px]"
        >
          OPERA&nbsp;BI
        </span>
        {/* Signature segmented "O" from the official OPERA BIO logo */}
        <svg
          width="22"
          height="22"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="-ml-[1px] h-[18px] w-[18px] sm:h-[21px] sm:w-[21px]"
        >
          <path
            d="M 16 3.5 A 12.5 12.5 0 1 0 28.5 16"
            stroke={mainInk}
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          <path
            d="M 20.2 4.3 A 12.5 12.5 0 0 1 27.7 11.8"
            stroke={accentInk}
            strokeWidth="3.4"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <span
        style={{ color: subInk }}
        className="mt-1 hidden font-sans text-[8.5px] font-medium uppercase tracking-[0.34em] sm:block"
      >
        MEDICAL AESTHETICS
      </span>
    </div>
  );
};
