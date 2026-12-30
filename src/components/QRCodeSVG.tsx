import React, { useMemo } from 'react';
import QRCode from 'qrcode';

interface QRCodeSVGProps {
  value: string;
  size?: number;
  className?: string;
}

/**
 * Genuine ISO/IEC 18004 scannable QR code rendered as a single crisp SVG path
 * with a standard 4-module quiet zone for instant iOS/Android camera scanning.
 */
export const QRCodeSVG: React.FC<QRCodeSVGProps> = ({ value, size = 168, className = '' }) => {
  const { pathData, viewBoxSize } = useMemo(() => {
    const qr = QRCode.create(value || 'https://tahdeeb-barbershop.pages.dev/', {
      errorCorrectionLevel: 'M',
    });
    const moduleCount = qr.modules.size;
    const margin = 4;
    const total = moduleCount + margin * 2;

    const segments: string[] = [];
    for (let r = 0; r < moduleCount; r++) {
      for (let c = 0; c < moduleCount; c++) {
        if (qr.modules.get(r, c)) {
          segments.push(`M${c + margin},${r + margin}h1v1h-1z`);
        }
      }
    }

    return {
      pathData: segments.join(''),
      viewBoxSize: total,
    };
  }, [value]);

  return (
    <div
      className={`inline-flex items-center justify-center rounded-2xl bg-white p-2 shadow-xl ring-1 ring-black/10 ${className}`}
      aria-label={`QR Code for ${value}`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
        shapeRendering="crispEdges"
        role="img"
        aria-label={`Scannable QR code: ${value}`}
      >
        <rect x="0" y="0" width={viewBoxSize} height={viewBoxSize} fill="#FFFFFF" />
        <path d={pathData} fill="#000000" />
      </svg>
    </div>
  );
};
