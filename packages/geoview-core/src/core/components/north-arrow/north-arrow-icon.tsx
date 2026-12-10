import { memo } from 'react';

import { useTheme } from '@mui/material/styles';

import { logger } from '@/core/utils/logger';
import { getMapArtwork } from '@/ui/style/palette-extensions';

/** Properties for the north arrow icon. */
interface NorthArrowIconProps {
  /** The icon width in pixels. */
  width: number;
  /** The icon height in pixels. */
  height: number;
}

/**
 * Creates a north arrow SVG icon.
 *
 * Memoized to prevent re-renders when dimensions and theme remain unchanged.
 *
 * @param props - The north arrow icon properties
 * @returns The north arrow SVG element
 */
export const NorthArrowIcon = memo((props: NorthArrowIconProps): JSX.Element => {
  logger.logTraceRender('components/north-arrow/north-arrow-icon');

  const { width, height } = props;
  const theme = useTheme();
  const { northArrow } = getMapArtwork(theme);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid meet"
      viewBox="0 0 24 24"
      focusable="false"
      style={{ width, height }}
    >
      <g transform="translate(-285.24 -142.234)">
        <path
          d="M305.91 156.648a8.652 8.652 0 0 1-8.654 8.653 8.652 8.652 0 0 1-8.653-8.653 8.653 8.653 0 0 1 8.653-8.653 8.653 8.653 0 0 1 8.653 8.653z"
          fill={northArrow.fill}
          stroke={northArrow.fill}
          strokeWidth=".895"
        />
        <path
          d="M304.982 156.648a7.725 7.725 0 0 1-7.726 7.726 7.725 7.725 0 0 1-7.726-7.726 7.725 7.725 0 0 1 7.726-7.726 7.725 7.725 0 0 1 7.726 7.726z"
          fill="none"
          stroke={northArrow.shadeDark}
          strokeWidth=".799"
        />
        <path d="M297.256 156.648v-8.525" fill="none" stroke={northArrow.outline} strokeWidth=".067" />
        <path
          d="M297.258 143.48l8.793 22.432-8.811-8.812-8.812 8.812z"
          fill={northArrow.fill}
          stroke={northArrow.fill}
          strokeWidth=".912"
        />
        <path
          d="M297.256 144.805l7.726 19.568-7.726-7.726-7.726 7.726z"
          fill={northArrow.shadeLight}
          stroke={northArrow.outline}
          strokeWidth=".266"
          strokeLinecap="square"
        />
        <path d="M297.256 144.666l-7.726 19.568 7.726-7.726" fill={northArrow.shadeDark} strokeWidth=".296" strokeLinecap="square" />
      </g>
    </svg>
  );
});
NorthArrowIcon.displayName = 'NorthArrowIcon';

/**
 * Creates a north pole flag SVG icon.
 *
 * Memoized to prevent re-renders since the icon takes no props and never changes.
 *
 * @returns The north pole SVG element
 */
export const NorthPoleIcon = memo((): JSX.Element => {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24">
      <path d="M0 0h24v24H0z" fill="none" />
      <path d="M14.4 6L14 4H5v17h2v-7h5.6l.4 2h7V6z" />
    </svg>
  );
});
NorthPoleIcon.displayName = 'NorthPoleIcon';
