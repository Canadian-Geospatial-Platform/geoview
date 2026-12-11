import { useEffect, useMemo, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';

import type { OverviewMap as OLOverviewMap } from 'ol/control';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@mui/material/styles';

import { ChevronLeftIcon } from '@/ui/icons';
import { Tooltip } from '@/ui/tooltip/tooltip';
import { logger } from '@/core/utils/logger';
import { Box } from '@/ui/layout';
import type { SxStyles } from '@/ui/style/types';
import { getSxClasses } from './overview-map-toggle-styles';

/** Properties for the overview map toggle. */
interface OverviewMapToggleProps {
  /** OpenLayers overview map control. */
  overviewMap: OLOverviewMap;
}
/**
 * Creates a toggle icon button for the overview map.
 *
 * @param props - The overview map toggle properties
 * @returns The toggle icon button or null if not yet mounted
 */
export function OverviewMapToggle(props: OverviewMapToggleProps): JSX.Element | null {
  logger.logTraceRender('components/overview-map/overview-map-toggle');

  // Component props
  const { overviewMap } = props;

  // Hook
  const { t } = useTranslation<string>();
  const tooltipAndAria = t('mapctrl.overviewmap.toggle');
  const theme = useTheme();
  /**
   * Builds the styles for the overview map toggle.
   */
  const memoSxClasses = useMemo((): SxStyles => {
    logger.logTraceUseMemo('OVERVIEW-MAP-TOGGLE - memoSxClasses', theme);
    return getSxClasses(theme);
  }, [theme]);

  // State
  const [isExpanded, setIsExpanded] = useState(true);
  const [targetElement, setTargetElement] = useState<HTMLDivElement | null>(null);

  /**
   * Handles when the user clicks the toggle button to expand or collapse the overview map.
   */
  const handleClick = useCallback((): void => {
    const isCollapsed = overviewMap.getCollapsed();
    setIsExpanded(!isCollapsed);

    const overviewMapViewport = overviewMap.getOverviewMap().getTargetElement() as HTMLDivElement;

    if (overviewMapViewport) {
      if (!isCollapsed) {
        overviewMapViewport.style.width = '150px';
        overviewMapViewport.style.height = '150px';
      } else {
        overviewMapViewport.style.width = '40px';
        overviewMapViewport.style.height = '40px';
        overviewMapViewport.style.margin = '0';
      }
    }
  }, [overviewMap]);

  /**
   * Polls for the overview map button element and attaches the click handler.
   */
  useEffect(() => {
    logger.logTraceUseEffect('OVERVIEW-MAP-TOGGLE - mount');
    let isCleanedUp = false;

    const intervalId = setInterval(() => {
      if (isCleanedUp) return;
      const overviewMapElement = overviewMap.getOverviewMap().getTargetElement();
      if (!overviewMapElement) return;

      const button = overviewMapElement.parentElement?.querySelector('button');
      if (!button) return;

      // Find the div inside the button
      const buttonDiv = button.querySelector('div');
      if (!buttonDiv) return;

      // Found the button, clear interval and set up events
      clearInterval(intervalId);
      button.setAttribute('aria-label', tooltipAndAria);
      button.addEventListener('click', handleClick);
      setTargetElement(buttonDiv);
    }, 100);

    // Cleanup function to remove event listener
    return (): void => {
      logger.logTraceUseEffectUnmount('OVERVIEW-MAP-TOGGLE - unmount');
      isCleanedUp = true;
      clearInterval(intervalId);
      const button = targetElement?.parentElement;
      if (button) {
        button.removeEventListener('click', handleClick);
      }
    };
  }, [handleClick, tooltipAndAria, overviewMap, targetElement]);

  if (!targetElement) return null;

  return createPortal(
    <Tooltip title={tooltipAndAria}>
      <Box sx={memoSxClasses.toggleBtnContainer}>
        <Box component="div" sx={memoSxClasses.toggleBtn} className={isExpanded ? `minimapOpen` : `minimapClosed`}>
          <ChevronLeftIcon />
        </Box>
      </Box>
    </Tooltip>,
    targetElement
  );
}
