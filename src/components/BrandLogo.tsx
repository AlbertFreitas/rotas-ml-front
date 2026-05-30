type BrandLogoProps = {
  className?: string;
  alt?: string;
};

export const BrandMark = ({ className = 'h-10 w-10', alt = 'Logo SobraRota' }: BrandLogoProps) => (
  <img
    src="/branding/sobrarota-logo-icon-256.png"
    alt={alt}
    className={`rounded-xl object-contain ${className}`}
    loading="eager"
    decoding="async"
  />
);

export const BrandWordmark = ({ className = 'h-10', alt = 'SobraRota' }: BrandLogoProps) => (
  <img
    src="/branding/sobrarota-logo-horizontal-640.png"
    alt={alt}
    className={`object-contain ${className}`}
    loading="eager"
    decoding="async"
  />
);
