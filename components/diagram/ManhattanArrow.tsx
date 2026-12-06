'use client'

import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PlayArrowOutlinedIcon from '@mui/icons-material/PlayArrowOutlined';

type Direction = 'left' | 'right' | 'up' | 'down';

type PathSegment = {
  direction: Direction;
  length: number;
};

interface ManhattanArrowProps {
  start: {
    x: number;
    y: number;
  };
  path: PathSegment[];
  type: 'dependency' | 'implements'
  rotation: 0 | 90 | 180 | 270; 
  /** 'active' draws the arrow thicker and in blue, 'dimmed' fades it out. */
  emphasis?: 'active' | 'dimmed';
}

const ACTIVE_COLOR = 'var(--color-brand-blue)'

export default function ManhattanArrow({ start, path, type, rotation, emphasis }: ManhattanArrowProps) {
  const color = emphasis === 'active' ? ACTIVE_COLOR : 'black'
  let x = start.x;
  let y = start.y;
  let d = '';

  d += `M ${x} ${y} `;

  for (const { direction, length } of path) {
    if (direction === 'left') {
      x -= length;
    } else if (direction === 'right') {
      x += length;
    } else if (direction === 'up') {
      y -= length;
    } else if (direction === 'down') {
      y += length;
    }

    d+= `L ${x} ${y} `;
  }

  let foreignX = x;
  let foreignY = y;

  if (rotation === 0) {
    foreignX = x - 6; // Adjust for arrow size
    foreignY = y - 9; // Adjust for arrow size
  }
  else if (rotation === 90) {
    foreignX = x - 10.5; // Adjust for arrow size
    foreignY = y - 7; // Adjust for arrow size
  }
  else if (rotation === 180) {
    foreignX = x - 12; // Adjust for arrow size
    foreignY = y - 9; // Adjust for arrow size
  }
  else if (rotation === 270) {
    foreignX = x - 10.5; // Adjust for arrow size
    foreignY = y - 12; // Adjust for arrow size
  }

  return (
    <svg 
      width={1000}
      height={700}
      viewBox="0 0 1000 700"
      style={{
        overflow: 'visible',
        position: 'absolute',
        top: 0,
        left: 0,
        zIndex: emphasis === 'active' ? 10000 : 9999,
        pointerEvents: 'none',
        opacity: emphasis === 'dimmed' ? 0.15 : 1,
        transition: 'opacity 0.2s ease',
        border: '1px solid transparent', // for debugging
      }}
    >
      <path
        d={d}
        stroke={color}
        strokeWidth={emphasis === 'active' ? 3 : 2}
        fill="none"
      />
      <foreignObject
        x={foreignX}
        y={foreignY}
        width={20}
        height={20}
      >
        { type === "dependency" ? 
          <PlayArrowIcon
            style={{
              width: '20px',
              height: '20px',
              color,
              transform: `rotate(${rotation}deg)`,
            }}
          />
          :
          <PlayArrowOutlinedIcon
            style={{
              width: '20px',
              height: '20px',
              color,
              transform: `rotate(${rotation}deg)`,
            }}
          />
        }
      </foreignObject>
    </svg> 
  )
}