import type { PaletteMode } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { alpha, darken, lighten } from '@mui/material/styles';
import { defaultMapArtwork } from '@/ui/style/default';
import type { IGeoViewMapArtwork } from '@/ui/style/types';

/** Read GeoView palette extensions with external MUI theme fallbacks; add new resolvers here. */

/** Background and overlay colours used by table rows. */
export interface TableRowColors {
  base: string;
  stripe: string;
  hover: string;
}

/**
 * Creates table row colours from a background and optional overrides.
 *
 * @param background - The theme's default background colour
 * @param mode - The theme's palette mode
 * @param colors - Optional theme-owned table row colours
 * @returns Resolved table row colours
 */
export const createTableRowColors = (background: string, mode: PaletteMode, colors?: Partial<TableRowColors>): TableRowColors => {
  const base = colors?.base ?? (mode === 'dark' ? lighten(background, 0.05) : background);

  // Dark hover lightens the row, so darken the stripe to keep the states distinct.
  const stripe = colors?.stripe ?? (mode === 'dark' ? darken(base, 0.3) : darken(background, 0.01));

  return {
    base,
    stripe,
    // MRT 3.2.1 layers this translucent colour over the cell background on hover.
    hover: colors?.hover ?? alpha(mode === 'dark' ? lighten(base, 0.3) : darken(base, 0.3), 0.3),
  };
};

/**
 * Gets theme-owned table row colours, with fallbacks for external MUI themes.
 *
 * @param theme - The theme object
 * @returns Resolved table row colours
 */
export const getTableRowColors = (theme: Theme): TableRowColors => {
  const { tableRows, background, mode } = theme.palette;
  if (tableRows?.base && tableRows.stripe && tableRows.hover) return tableRows;
  return createTableRowColors(background.default, mode, tableRows);
};

/**
 * Gets map artwork colours, with defaults for external MUI themes.
 *
 * @param theme - The theme object
 * @returns Resolved map artwork colours
 */
export const getMapArtwork = (theme: Theme): IGeoViewMapArtwork => theme.palette.geoViewColor?.mapArtwork ?? defaultMapArtwork;
