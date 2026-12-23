'use client';

import './ShinyText.css';

export default function ShinyText({
  text,
  disabled = false,
  className = '',
  color = '#A3A3A3',
}) {
  return (
    <span
      className={`shiny-text ${disabled ? 'disabled' : ''} ${className}`}
      style={{
        ['--st-color']: color,
      }}
    >
      {text}
    </span>
  );
}

