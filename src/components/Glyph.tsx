import React from 'react';

/**
 * Dot-matrix mark — the one visual device this brand is built from.
 * Everything here is plain spans, so it costs nothing on a cheap phone and can
 * be animated with transform/opacity only.
 */

const U_MASK = [
  '1000001',
  '1000001',
  '1000001',
  '1000001',
  '1000001',
  '1000001',
  '1000001',
  '0100010',
  '0011100',
];

interface Props {
  pattern?: 'u' | 'strip' | 'dot';
  dots?: number;
  size?: number;
  gap?: number;
  tone?: 'amber' | 'snow' | 'ink';
  animate?: boolean;
  className?: string;
  label?: string;
}

export const Glyph: React.FC<Props> = ({
  pattern = 'u',
  dots = 21,
  size = 7,
  gap = 7,
  tone = 'amber',
  animate = true,
  className = '',
  label,
}) => {
  const rows: string[] =
    pattern === 'u' ? U_MASK : pattern === 'strip' ? ['1'.repeat(dots)] : ['10'.repeat(Math.ceil(dots / 2)).slice(0, dots)];

  let index = 0;
  return (
    <div
      className={`glyph glyph-${pattern} ${animate ? 'is-animated' : ''} ${className}`}
      style={{ ['--dot' as string]: `${size}px`, ['--gap' as string]: `${gap}px` }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {rows.map((row, rowIndex) => (
        <div className="glyph-row" key={rowIndex}>
          {row.split('').map((cell, cellIndex) => {
            const on = cell === '1';
            const style = { ['--i' as string]: `${index}` };
            index += 1;
            return (
              <span
                key={cellIndex}
                className={`glyph-dot tone-${tone}${on ? ' is-on' : ''}`}
                style={style}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
};
