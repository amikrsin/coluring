import React from 'react';
import { VectorShapeKind } from '../utils/worksheet-vectors';

interface ShapeIconProps {
  kind: VectorShapeKind;
  className?: string;
}

export const ShapeIcon: React.FC<ShapeIconProps> = ({ kind, className = 'w-4 h-4' }) => {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
    className,
  };

  switch (kind) {
    case 'line':
      return (
        <svg {...common}>
          <line x1="4" y1="20" x2="20" y2="4" />
        </svg>
      );
    case 'curve':
      return (
        <svg {...common}>
          <path d="M4 18 Q12 2 20 14" />
        </svg>
      );
    case 'arrow':
      return (
        <svg {...common}>
          <line x1="5" y1="19" x2="19" y2="5" />
          <polyline points="11 5 19 5 19 13" />
        </svg>
      );
    case 'circle':
      return (
        <svg {...common}>
          <ellipse cx="12" cy="12" rx="8.5" ry="6.5" />
        </svg>
      );
    case 'half-circle':
      return (
        <svg {...common}>
          <path d="M4 16a8 8 0 0 1 16 0" />
        </svg>
      );
    case 'rectangle':
      return (
        <svg {...common}>
          <rect x="3.5" y="5.5" width="17" height="13" />
        </svg>
      );
    case 'rounded-rectangle':
      return (
        <svg {...common}>
          <rect x="3.5" y="5.5" width="17" height="13" rx="3.5" />
        </svg>
      );
    case 'polygon':
      return (
        <svg {...common}>
          <polygon points="5 7 15 4 20 11 16 20 6 18 9 12" />
        </svg>
      );
    case 'triangle':
      return (
        <svg {...common}>
          <polygon points="12 4 20.5 19.5 3.5 19.5" />
        </svg>
      );
    case 'right-triangle':
      return (
        <svg {...common}>
          <polygon points="5 4 20 19.5 5 19.5" />
        </svg>
      );
    case 'diamond':
      return (
        <svg {...common}>
          <polygon points="12 3.5 20.5 12 12 20.5 3.5 12" />
        </svg>
      );
    case 'pentagon':
      return (
        <svg {...common}>
          <polygon points="12 3.5 20 9.5 17 19.5 7 19.5 4 9.5" />
        </svg>
      );
    case 'hexagon':
      return (
        <svg {...common}>
          <polygon points="12 3.5 19.5 7.8 19.5 16.2 12 20.5 4.5 16.2 4.5 7.8" />
        </svg>
      );
    case 'arrow-right':
      return (
        <svg {...common}>
          <polygon points="3.5 9 13 9 13 5 20.5 12 13 19 13 15 3.5 15" />
        </svg>
      );
    case 'arrow-left':
      return (
        <svg {...common}>
          <polygon points="20.5 9 11 9 11 5 3.5 12 11 19 11 15 20.5 15" />
        </svg>
      );
    case 'arrow-up':
      return (
        <svg {...common}>
          <polygon points="9 20.5 9 11 5 11 12 3.5 19 11 15 11 15 20.5" />
        </svg>
      );
    case 'arrow-down':
      return (
        <svg {...common}>
          <polygon points="9 3.5 9 13 5 13 12 20.5 19 13 15 13 15 3.5" />
        </svg>
      );
    case 'star-4':
      return (
        <svg {...common}>
          <polygon points="12 3 14.5 9.5 21 12 14.5 14.5 12 21 9.5 14.5 3 12 9.5 9.5" />
        </svg>
      );
    case 'star-5':
      return (
        <svg {...common}>
          <polygon points="12 3.2 14.6 8.8 20.8 9.6 16.2 13.8 17.4 20 12 16.9 6.6 20 7.8 13.8 3.2 9.6 9.4 8.8" />
        </svg>
      );
    case 'star-6':
      return (
        <svg {...common}>
          <polygon points="12 3 14.5 7.5 19.8 7.5 17 12 19.8 16.5 14.5 16.5 12 21 9.5 16.5 4.2 16.5 7 12 4.2 7.5 9.5 7.5" />
        </svg>
      );
    case 'callout-rect':
      return (
        <svg {...common}>
          <path d="M6 4.5h12a2.5 2.5 0 0 1 2.5 2.5v6.5A2.5 2.5 0 0 1 18 16h-6.5L7 20v-4H6a2.5 2.5 0 0 1-2.5-2.5V7A2.5 2.5 0 0 1 6 4.5Z" />
        </svg>
      );
    case 'callout-oval':
      return (
        <svg {...common}>
          <path d="M12 4.5c4.7 0 8.5 2.6 8.5 5.8S16.7 16 12 16c-.9 0-1.8-.1-2.6-.3L5.5 19.5l1.2-4.6C4.7 13.9 3.5 12.2 3.5 10.3 3.5 7.1 7.3 4.5 12 4.5Z" />
        </svg>
      );
    case 'callout-cloud':
      return (
        <svg {...common}>
          <path d="M7.5 15.5h9a3.5 3.5 0 0 0 .8-6.9 4.5 4.5 0 0 0-8.6-1.1A3.3 3.3 0 0 0 7.5 15.5Z" />
          <circle cx="7" cy="18.2" r="1.2" />
          <circle cx="4.8" cy="20.2" r="0.8" />
        </svg>
      );
    case 'heart':
      return (
        <svg {...common}>
          <path d="M12 20s-7.5-4.8-8.5-9.5A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 3.7C19.5 15.2 12 20 12 20Z" />
        </svg>
      );
    case 'lightning':
      return (
        <svg {...common}>
          <polygon points="13.5 3 5.5 13 11.5 13 9.5 21 18.5 10.5 12.5 10.5" />
        </svg>
      );
  }
};
