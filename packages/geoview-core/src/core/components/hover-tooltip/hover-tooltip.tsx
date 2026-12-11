import { memo, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { Theme } from '@mui/material/styles';
import { useTheme } from '@mui/material/styles';
import { Box } from '@/ui/layout';
import { BrowserNotSupportedIcon } from '@/ui/icons';

import { useStoreMapHoverFeatureInfo, useStoreMapIsMouseInsideMap, useStoreMapPointerPosition } from '@/core/stores/states/map-state';
import { getSxClasses } from './hover-tooltip-styles';
import { useStoreGeoViewMapId } from '@/core/stores/geoview-store';
import { useStoreAppDisplayLanguage } from '@/core/stores/states/app-state';
import { DomHelper } from '@/core/utils/dom-helper';
import { logger } from '@/core/utils/logger';
import { DateMgt } from '@/core/utils/date-mgt';
import {
  useStoreLayerDateTemporalModeSet,
  useStoreLayerDisplayDateFormatSet,
  useStoreLayerDisplayDateTimezoneSet,
} from '@/core/stores/states/layer-state';

/**
 * Creates the hover tooltip component.
 *
 * Memoized to prevent re-renders since this component has no props.
 *
 * @returns The hover tooltip element, or null when not visible
 */
export const HoverTooltip = memo((): JSX.Element | null => {
  // Log
  logger.logTraceRenderDetailed('components/hover-tooltip/hover-tooltip');

  // Hooks
  const { t } = useTranslation<string>();
  const theme: Theme & {
    iconImage: React.CSSProperties;
  } = useTheme();
  const memoSxClasses = useMemo((): ReturnType<typeof getSxClasses> => getSxClasses(theme), [theme]);

  // Refs
  const tooltipRef = useRef<HTMLDivElement>(null);
  const mapRectRef = useRef<DOMRect | null>(null);

  // Store values
  const mapId = useStoreGeoViewMapId();
  const hoverFeatureInfo = useStoreMapHoverFeatureInfo();
  const isMouseouseInMap = useStoreMapIsMouseInsideMap();
  const mapElem = DomHelper.getMapTargetElement(mapId);
  const language = useStoreAppDisplayLanguage();
  const layerDateTemporalModes = useStoreLayerDateTemporalModeSet();
  const displayDateFormats = useStoreLayerDisplayDateFormatSet();
  const displayDateTimezones = useStoreLayerDisplayDateTimezoneSet();
  const pointerPosition = useStoreMapPointerPosition();

  /**
   * Formats the hovered feature value for display.
   */
  const memoValue = useMemo((): string | undefined => {
    logger.logTraceUseMemo('HOVER TOOLTIP - memoValue', hoverFeatureInfo?.fieldInfo?.value);

    const valueRaw = hoverFeatureInfo?.fieldInfo?.value;
    let valueString = valueRaw !== undefined ? (valueRaw as string) : undefined;

    // If the value is a date
    if (valueRaw instanceof Date) {
      const layerDateTemporalMode = layerDateTemporalModes[hoverFeatureInfo!.layerPath];
      valueString = DateMgt.formatDate(
        valueRaw,
        displayDateFormats[hoverFeatureInfo!.layerPath][language],
        language,
        displayDateTimezones[hoverFeatureInfo!.layerPath],
        layerDateTemporalMode
      );
    }
    return valueString;
  }, [hoverFeatureInfo, displayDateFormats, displayDateTimezones, language, layerDateTemporalModes]);

  /**
   * Calculates the tooltip position with boundary checks.
   */
  const memoPosition = useMemo((): { left: string; top: string; isValid: boolean } => {
    logger.logTraceUseMemo('HOVER TOOLTIP - position', pointerPosition);

    // Early return in memo
    // Check for all required conditions upfront
    if (!pointerPosition?.pixel || !mapElem || memoValue === undefined || !isMouseouseInMap) {
      return { left: '0', top: '0', isValid: false };
    }

    let tooltipX = pointerPosition.pixel[0] + 10;
    let tooltipY = pointerPosition.pixel[1] - 30;

    // Approximate width calculation (50px for empty tooltip)
    // Assuming average character width of 10px and adding padding/margins
    let approximateWidth = 25 + memoValue.length * 10;

    // After a certain length, the string is cut off with ellipsis in the tooltip, so we have a max width.
    if (approximateWidth > 370) approximateWidth = 370; // Cap to max width

    // Only get getBoundingClientRect if we don't have it stored
    if (!mapRectRef.current) mapRectRef.current = mapElem.getBoundingClientRect();

    // Convert pointer position to be relative to map container and check if tooltip would overflow the viewport
    const relativePointerX = pointerPosition.pixel[0] + mapRectRef.current.left;
    const wouldOverflow = relativePointerX + approximateWidth > mapRectRef.current.right;

    // If overflow, apply offset
    if (wouldOverflow) tooltipX -= approximateWidth;

    // For height we can use a fixed value since tooltip is typically single line
    if (tooltipY < mapRectRef.current.top) tooltipY = pointerPosition.pixel[1] + 10;

    return { left: `${tooltipX}px`, top: `${tooltipY}px`, isValid: true };
  }, [mapElem, memoValue, isMouseouseInMap, pointerPosition]);

  /**
   * Computes the tooltip content and visibility state.
   */
  const memoTooltipContent = useMemo((): { content: { value: string | undefined; icon: string }; isVisible: boolean } => {
    logger.logTraceUseMemo('HOVER TOOLTIP - tooltipContent', hoverFeatureInfo);

    if (!hoverFeatureInfo || !memoPosition.isValid) {
      return {
        content: { value: '', icon: '' },
        isVisible: false,
      };
    }

    return {
      content: {
        value: memoValue,
        icon: hoverFeatureInfo.featureIcon ? hoverFeatureInfo.featureIcon : '',
      },
      isVisible: true,
    };
  }, [hoverFeatureInfo, memoValue, memoPosition.isValid]);

  return (
    <Box
      ref={tooltipRef}
      sx={memoSxClasses.tooltipItem}
      style={{
        visibility: memoPosition.isValid && memoTooltipContent.isVisible ? 'visible' : 'hidden',
        left: memoPosition.left,
        top: memoPosition.top,
      }}
    >
      {memoTooltipContent.content.icon ? (
        <Box component="img" className="layer-icon" alt={t('hovertooltip.alticon')} src={memoTooltipContent.content.icon} />
      ) : (
        <Box component="div" className="layer-icon" aria-label={t('hovertooltip.alticon')}>
          <BrowserNotSupportedIcon />
        </Box>
      )}
      {memoTooltipContent.content.value !== undefined && <Box sx={memoSxClasses.tooltipText}>{memoTooltipContent.content.value}</Box>}
    </Box>
  );
});
HoverTooltip.displayName = 'HoverTooltip';
