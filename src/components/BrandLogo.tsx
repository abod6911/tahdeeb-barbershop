import React from 'react';
import { TahdeebShearsSVG } from './common/TahdeebShearsSVG';

interface BrandLogoProps {
  onClick?: () => void;
  compact?: boolean;
  lang?: 'ar' | 'en';
  isHeaderTarget?: boolean;
  hideMark?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  onClick,
  compact = false,
  lang = 'ar',
  isHeaderTarget = false,
  hideMark = false,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex min-h-[44px] shrink-0 items-center gap-2.5 text-start focus:outline-none"
      aria-label={lang === 'ar' ? 'تهذيب — الرئيسية' : 'TAHDEEB Home'}
    >
      {/* Exact 36×42px container matching 200:230 shear aspect ratio for <=1px landing precision */}
      <span
        data-intro-logo-target={isHeaderTarget ? 'true' : undefined}
        style={{
          transform: 'translateZ(0)',
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
        }}
        className="inline-flex h-[42px] w-[36px] shrink-0 items-center justify-center"
      >
        {!hideMark && (
          <TahdeebShearsSVG
            mode="static"
            className="block h-full w-full transition-transform duration-300 group-hover:scale-105"
          />
        )}
      </span>

      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            dir="ltr"
            className="font-tahdeeb-serif text-[15px] font-semibold tracking-[0.24em] text-[#DFC99B] sm:text-base"
            style={{
              color: 'var(--brand-gold-text, #DFC99B)',
            }}
          >
            {lang === 'ar' ? (
              <span className="font-tahdeeb-arabic text-xl font-bold tracking-normal">
                تَهْذِيب
              </span>
            ) : (
              'TAHDEEB'
            )}
          </span>
          <span className="mt-0.5 hidden text-[9px] font-medium whitespace-nowrap tracking-[0.22em] text-[var(--text-muted)] sm:block">
            {lang === 'ar' ? 'حِرفَةُ الحِلاقة' : 'BARBER & CRAFT'}
          </span>
        </span>
      )}
    </button>
  );
};
