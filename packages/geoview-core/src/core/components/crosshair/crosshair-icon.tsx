import { memo } from 'react';
import { useTheme } from '@mui/material/styles';

import { logger } from '@/core/utils/logger';
import { getMapArtwork } from '@/ui/style/palette-extensions';

/**
 * Renders the crosshair SVG icon.
 *
 * Memoized to avoid re-renders unless the theme changes.
 *
 * @returns The crosshair icon element
 */
export const CrosshairIcon = memo((): JSX.Element => {
  // Log
  logger.logTraceRender('components/crosshair/crosshair-icon');

  const theme = useTheme();
  const { crosshair } = getMapArtwork(theme);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" viewBox="0 0 275 275" focusable="false">
      <g fill="none" stroke={crosshair} strokeWidth="2">
        <path d="M6.57 137.5h261.86M137.5 6.57v261.86" />
        <circle cx="137.5" cy="137.5" r="64.4" />
      </g>
    </svg>
  );
});
CrosshairIcon.displayName = 'CrosshairIcon';
