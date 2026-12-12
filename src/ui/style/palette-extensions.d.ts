import type { PaletteMode } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import type { IGeoViewMapArtwork } from '@/ui/style/types';
/** Read GeoView palette extensions with external MUI theme fallbacks; add new resolvers here. */
/** Contrast-adjusted colours for severity icons and graphics. */
export interface SeverityGraphicColors {
    error: string;
    warning: string;
    info: string;
    success: string;
}
/** A search-highlight background and its readable foreground. */
export interface SearchHighlightColor {
    background: string;
    text: string;
}
/** Match and current-match colours for text search highlights. */
export interface SearchHighlightColors {
    match: SearchHighlightColor;
    current: SearchHighlightColor;
}
/**
 * Creates default search-highlight colours for the current palette mode.
 *
 * @param mode - The theme's palette mode
 * @returns Search-highlight backgrounds and readable foregrounds
 */
export declare const createSearchHighlight: (mode: PaletteMode) => SearchHighlightColors;
/**
 * Gets theme-owned search-highlight colours, with a fallback for external MUI themes.
 *
 * @param theme - The theme object
 * @returns Search-highlight backgrounds and readable foregrounds
 */
export declare const getSearchHighlight: (theme: Theme) => SearchHighlightColors;
/**
 * Gets theme-owned severity graphic colours, with palette-main fallbacks for external MUI themes.
 *
 * @param theme - The theme object
 * @returns Severity graphic colours
 */
export declare const getSeverityGraphic: (theme: Theme) => SeverityGraphicColors;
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
export declare const createTableRowColors: (background: string, mode: PaletteMode, colors?: Partial<TableRowColors>) => TableRowColors;
/**
 * Gets theme-owned table row colours, with fallbacks for external MUI themes.
 *
 * @param theme - The theme object
 * @returns Resolved table row colours
 */
export declare const getTableRowColors: (theme: Theme) => TableRowColors;
/**
 * Gets map artwork colours, with defaults for external MUI themes.
 *
 * @param theme - The theme object
 * @returns Resolved map artwork colours
 */
export declare const getMapArtwork: (theme: Theme) => IGeoViewMapArtwork;
//# sourceMappingURL=palette-extensions.d.ts.map