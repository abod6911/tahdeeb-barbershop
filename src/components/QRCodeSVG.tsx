import React, { useMemo } from 'react';

interface QRCodeSVGProps {
  value: string;
  size?: number;
  className?: string;
}

/** Deterministic crisp SVG QR-style booking pass visual */
export const QRCodeSVG: React.FC<QRCodeSVGProps> = ({ value, size = 148, className = '' }) => {
  const modules = useMemo(() => {
    const grid = 21;
    const matrix: boolean[][] = Array.from({ length: grid }, () =>
      Array.from({ length: grid }, () => false)
    );
    const reserved: boolean[][] = Array.from({ length: grid }, () =>
      Array.from({ length: grid }, () => false)
    );

    const drawFinder = (r0: number, c0: number) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = r0 + r;
          const cc = c0 + c;
          if (rr < 0 || rr >= grid || cc < 0 || cc >= grid) continue;
          reserved[rr][cc] = true;
          const inOuter = r === 0 || r === 6 || c === 0 || c === 6;
          const inCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          const inBox = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          matrix[rr][cc] = inBox && (inOuter || inCore);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, grid - 7);
    drawFinder(grid - 7, 0);

    // Timing patterns
    for (let i = 8; i < grid - 8; i++) {
      reserved[6][i] = true;
      reserved[i][6] = true;
      matrix[6][i] = i % 2 === 0;
      matrix[i][6] = i % 2 === 0;
    }

    // Deterministic hash stream from value
    let seed = 2166136261;
    for (let i = 0; i < value.length; i++) {
      seed ^= value.charCodeAt(i);
      seed = Math.imul(seed, 16777619);
    }

    const nextBit = () => {
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      return (seed >>> 0) % 100 < 52;
    };

    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        if (!reserved[r][c]) {
          matrix[r][c] = nextBit();
        }
      }
    }

    return { grid, matrix };
  }, [value]);

  const cellSize = size / (modules.grid + 4);
  const offset = cellSize * 2;

  return (
    <div
      className={`inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white p-2.5 shadow-xl ${className}`}
      aria-label={`QR Code for ${value}`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        shapeRendering="crispEdges"
      >
        <rect x="0" y="0" width={size} height={size} fill="#FFFFFF" />
        {modules.matrix.map((row, r) =>
          row.map((on, c) =>
            on ? (
              <rect
                key={`${r}-${c}`}
                x={offset + c * cellSize}
                y={offset + r * cellSize}
                width={cellSize + 0.05}
                height={cellSize + 0.05}
                rx={cellSize * 0.12}
                fill="#0B0B0D"
              />
            ) : null
          )
        )}
      </svg>
    </div>
  );
};
