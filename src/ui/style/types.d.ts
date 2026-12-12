import type { Theme } from '@mui/material/styles';
import type { SxProps } from '@mui/system';
import type { TYPOGRAPHY_SCALE } from '@/ui/style/default';
/** Named steps in the canonical design-pixel typography scale. */
export type TypographyScaleKey = keyof typeof TYPOGRAPHY_SCALE;
/** Standard MUI typography variants plus GeoView's label variant. */
export type TypographyVariant = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'subtitle1' | 'subtitle2' | 'body1' | 'body2' | 'caption' | 'overline' | 'button' | 'label';
/** Per-display-theme variant overrides restricted to canonical scale keys. */
export type TypographyScaleOverrides = Partial<Record<TypographyVariant, TypographyScaleKey>>;
/** Calibrated conversion and optional display-theme typography overrides. */
export type ThemeTypographyInput = {
    /** Converts design pixels with the calibrated base theme. */
    pxToRem: (size: number) => string;
    /** Optional scale-key substitutions for this display theme. */
    scaleOverrides?: TypographyScaleOverrides;
};
declare const ColorKeyValues: number[];
type ColorKey = (typeof ColorKeyValues)[number];
type ColorRecord = Record<ColorKey, string>;
/** MUI Theme type re-exported for plugin package use. */
export type { Theme };
/** MUI SxProps type re-exported for plugin package use when casting array sx props. */
export type { SxProps };
/** Record mapping sx property names to MUI SxProps values */
export type SxStyles = Record<string, SxProps<Theme> | SxProps>;
/** Supported sx sources for style composition. */
type SxPropSource<TTheme extends object = Theme> = SxProps<TTheme> | false | null | undefined;
/**
 * Composes MUI sx prop sources.
 *
 * @param sources - Style sources to compose in order
 * @returns Composed sx props, or undefined when no style sources exist
 */
export declare const composeSxProps: <TTheme extends object = Theme>(...sources: Array<SxPropSource<TTheme>>) => SxProps<TTheme> | undefined;
/**
 * Generates color shades and variants from a base color.
 *
 * Creates dark and light variations at intensity levels 50-1000 using MUI's
 * darken/lighten functions. Supports inverse mode where lighten/darken are swapped.
 *
 * @throws {NotSupportedError} When color format is invalid
 */
export declare class GeoViewColorClass {
    #private;
    main: string;
    isInverse: boolean;
    dark: ColorRecord;
    light: ColorRecord;
    /**
     * Creates a new color variation generator.
     *
     * @param mainColor - Valid hex, rgb, or rgba color string
     * @param isInverse - Whether to invert lighten/darken operations
     */
    constructor(mainColor: string, isInverse?: boolean);
    /**
     * Returns the main color with optional opacity.
     *
     * @param opacity - Alpha value between 0 and 1
     * @returns Color string with applied opacity
     */
    _main(opacity?: number): string;
    /**
     * Returns the main color with the specified opacity.
     *
     * @param opacity - Alpha value between 0 and 1
     * @returns Color string with applied opacity
     */
    opacity(opacity: number): string;
    /**
     * Lightens the main color by a coefficient (inverted in inverse mode).
     *
     * @param coefficient - Lighten intensity between 0 and 1
     * @param opacity - Optional alpha value between 0 and 1
     * @returns Lightened color string
     */
    lighten(coefficient: number, opacity?: number): string;
    /**
     * Darkens the main color by a coefficient (inverted in inverse mode).
     *
     * @param coefficient - Darken intensity between 0 and 1
     * @param opacity - Optional alpha value between 0 and 1
     * @returns Darkened color string
     */
    darken(coefficient: number, opacity?: number): string;
    /**
     * Returns black or white text color based on contrast ratio with the main color.
     *
     * @returns '#000000' for light backgrounds, '#FFFFFF' for dark backgrounds
     */
    contrastText(): string;
}
/** Focus indicator color configuration for WCAG-compliant keyboard navigation */
export interface IGeoViewFocusIndicator {
    /** Outline color for focus indicators (e.g., '#000' for light themes, '#fff' for dark themes) */
    outline: string;
    /** Halo/box-shadow color for focus indicators (e.g., '#fff' for light themes, 'rgba(0,0,0,0.8)' for dark themes) */
    halo: string;
}
/** Colours for viewer-owned map artwork and overlays. */
export interface IGeoViewMapArtwork {
    clickMarker: string;
    crosshair: string;
    northArrow: {
        fill: string;
        outline: string;
        shadeDark: string;
        shadeLight: string;
    };
    overview: {
        button: string;
        extent: string;
        shadow: string;
    };
    swiper: {
        control: string;
    };
}
/** GeoView color palette interface with semantic color categories */
export interface IGeoViewColors {
    white: string;
    bgColor: GeoViewColorClass;
    textColor: GeoViewColorClass;
    grey: GeoViewColorClass;
    primary: GeoViewColorClass;
    secondary: GeoViewColorClass;
    success: GeoViewColorClass;
    error: GeoViewColorClass;
    info: GeoViewColorClass;
    warning: GeoViewColorClass;
    mapArtwork?: IGeoViewMapArtwork;
    /** WCAG-compliant focus indicator colors for keyboard navigation */
    focusIndicator: IGeoViewFocusIndicator;
}
/** Compatibility font-size scale; prefer the owning map's theme.typography. */
export interface IGeoViewFontSizes {
    xxl: string;
    xl: string;
    lg: string;
    md: string;
    sm: string;
    xs: string;
    default: string;
    display?: string;
    /** @deprecated Generated multiplier keys will be removed at the next breaking release. */
    [key: string]: string | undefined;
}
/** GeoView spacing and sizing configuration for UI layout */
export interface IGeoViewSpacingAndSizing {
    layersTitleHeight?: string;
}
//# sourceMappingURL=types.d.ts.map