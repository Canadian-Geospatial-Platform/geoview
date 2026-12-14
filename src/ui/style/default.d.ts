import type { IGeoViewColors, IGeoViewFontSizes, IGeoViewMapArtwork } from '@/ui/style/types';
/** Default font family stack for GeoView UI components */
export declare const font = "'Roboto', 'Helvetica', 'Arial', sans-serif";
/** Default base font size multiplier in rem units */
export declare const defaultFontSize = 1;
/** Canonical typography sizes in design pixels, converted through the owning theme's pxToRem. */
export declare const TYPOGRAPHY_SCALE: {
    readonly xs: 12;
    readonly sm: 14;
    readonly default: 16;
    readonly md: 18;
    readonly lg: 20;
    readonly xl: 24;
    readonly xxl: 32;
    readonly display: 48;
};
/**
 * Named border-radius tokens, spread onto `theme.shape`.
 *
 * Values are px strings so they render identically in `sx`, `styleOverrides` and inline styles
 * (a numeric `borderRadius` in `sx` is multiplied by the base). `@/ui` components and `cssText`
 * strings import this constant directly because they may run under an external theme.
 */
export declare const GEOVIEW_SHAPE: {
    readonly borderRadiusNone: "0";
    readonly borderRadiusSm: "4px";
    readonly borderRadiusMd: "6px";
    readonly borderRadiusLg: "8px";
    readonly borderRadiusFull: "9999px";
};
/** Heading typography styles with bold weight */
export declare const headingStyles: {
    fontFamily: string;
    fontWeight: number;
};
/**
 * Visually hidden style pattern for screen reader-only content.
 *
 * This CSS pattern hides content visually while keeping it accessible
 * to screen readers, following WCAG best practices.
 *
 * @see https://www.w3.org/WAI/WCAG21/Techniques/css/C7
 */
export declare const visuallyHidden: {
    readonly position: "absolute";
    readonly width: "1px";
    readonly height: "1px";
    readonly padding: 0;
    readonly margin: "-1px";
    readonly overflow: "hidden";
    readonly clip: "rect(0, 0, 0, 0)";
    readonly whiteSpace: "nowrap";
    readonly border: 0;
};
/**
 * Standard CSS properties for text truncation with ellipsis.
 *
 * Use this for non-Typography elements (Box, span, div, table cells) that need text truncation.
 * For Typography components, use the `noWrap` prop instead.
 *
 * Note: This constant does not include `display` or width constraints. For ellipsis to work:
 * - The element must have `display: block` or `display: inline-block` (or be a flex/grid item)
 * - The element must have a constrained width (`maxWidth`, `width`, or flex constraints)
 * - For inline elements like `<span>`, use `display: 'inline-block'` to preserve inline flow
 *
 * @example
 * ```tsx
 * // Block element with maxWidth
 * const styles = {
 *   truncatedText: {
 *     display: 'block',
 *     maxWidth: '200px',
 *     ...ellipsisOverflow,
 *   },
 * };
 *
 * // Inline element (span) with inline-block
 * <Box component="span" sx={{ display: 'inline-block', maxWidth: '300px', ...ellipsisOverflow }}>
 *   {longText}
 * </Box>
 *
 * // Flex item (width constraint from parent)
 * <Box sx={{ display: 'flex' }}>
 *   <Box sx={{ flex: 1, minWidth: 0, ...ellipsisOverflow }}>
 *     {longText}
 *   </Box>
 * </Box>
 * ```
 */
export declare const ellipsisOverflow: {
    readonly overflow: "hidden";
    readonly textOverflow: "ellipsis";
    readonly whiteSpace: "nowrap";
};
/** Opacity values for interactive states (hover, selected, disabled, focus, activated) */
export declare const opacity: {
    hoverOpacity: number;
    selectedOpacity: number;
    disabledOpacity: number;
    focusOpacity: number;
    activatedOpacity: number;
};
/** Map artwork colours are independent of semantic UI colours. */
export declare const defaultMapArtwork: IGeoViewMapArtwork;
/** Default GeoView color palette with primary, secondary, and semantic colors */
export declare const geoViewColors: IGeoViewColors;
/**
 * Generates compatibility font sizes using the owning theme's calibrated conversion.
 *
 * @param pxToRem - Calibrated theme conversion from design pixels to rem
 * @returns Named scale sizes and retained legacy multiplier entries
 */
export declare const getGeoViewFontSizes: (pxToRem: (size: number) => string) => IGeoViewFontSizes;
/** @deprecated Uses an uncalibrated 16px root. Read the owning map's theme.typography instead. */
export declare const geoViewFontSizes: IGeoViewFontSizes;
//# sourceMappingURL=default.d.ts.map