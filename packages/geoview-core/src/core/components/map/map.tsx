import { useEffect, useMemo, useRef, useState } from 'react';
import type { FocusEvent } from 'react';
import { flushSync } from 'react-dom';

import { useTranslation } from 'react-i18next';

import { useTheme } from '@mui/material/styles';

import { Box } from '@/ui/layout';
import { ProgressBar } from '@/ui/linear-progress/linear-progress';
import { Typography } from '@/ui/typography/typography';
import { visuallyHidden } from '@/ui/style/default';
import type { SxStyles } from '@/ui/style/types';

import { NorthArrow, NorthPoleFlag } from '@/core/components/north-arrow/north-arrow';
import { Crosshair } from '@/core/components/crosshair/crosshair';
import { OverviewMap } from '@/core/components/overview-map/overview-map';
import { ClickMarker } from '@/core/components/click-marker/click-marker';
import { HoverTooltip } from '@/core/components/hover-tooltip/hover-tooltip';
import { DrawingHint } from '@/core/components/common/drawing-hint';
import type { MapViewer } from '@/geo/map/map-viewer';
import { getSxClasses } from './map-style';
import {
  useStoreMapInteraction,
  useStoreMapLoaded,
  useStoreMapNorthArrow,
  useStoreMapOverviewShouldBeVisible,
} from '@/core/stores/states/map-state';
import { useStoreGeoViewMapId } from '@/core/stores/geoview-store';
import { logger } from '@/core/utils/logger';

import { useStoreLayerAreLayersLoading } from '@/core/stores/states/layer-state';
import { useUIController } from '@/core/controllers/use-controllers';
import { DomHelper } from '@/core/utils/dom-helper';

/** Props for the Map component. */
type MapProps = {
  /** The map viewer instance. */
  viewer: MapViewer;
};

/**
 * Creates the map component.
 *
 * @param props - Properties defined in the MapProps type
 * @returns The map component
 */
export function Map(props: MapProps): JSX.Element {
  // Log
  logger.logTraceRender('components/map/map');

  const { viewer } = props;
  const { t } = useTranslation();
  const theme = useTheme();
  const memoSxClasses = useMemo((): SxStyles => getSxClasses(theme), [theme]);

  // internal state - get ref to div element
  const mapElement = useRef<HTMLElement>(null);

  // get values from the store
  const mapId = useStoreGeoViewMapId();
  const overviewShouldBeVisible = useStoreMapOverviewShouldBeVisible();
  const northArrow = useStoreMapNorthArrow();
  const mapLoaded = useStoreMapLoaded();
  const mapInteraction = useStoreMapInteraction();
  const layersAreLoading = useStoreLayerAreLayersLoading();
  const uiController = useUIController();
  const [shortcutMessage, setShortcutMessage] = useState<string>('');

  // flag to check if map is initialized. we added to prevent double rendering in StrictMode
  const hasRun = useRef<boolean>(false);

  /**
   * Deactivates crosshair interactions when keyboard focus leaves the map region.
   *
   * @param event - The map region blur event
   */
  const handleMapBlur = (event: FocusEvent<HTMLElement>): void => {
    if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
      uiController.setCrosshairActive(false);
    }
  };

  /**
   * Reactivates keyboard pan and zoom when the map target itself gains focus (e.g. hover focus after a blur), leaving the crosshair unchanged.
   *
   * @param event - The map region focus event
   */
  const handleMapFocus = (event: FocusEvent<HTMLElement>): void => {
    if (event.target === event.currentTarget && mapInteraction !== 'static') uiController.setActiveMapInteractionWCAG(true);
  };

  /**
   * Initializes the map viewer on mount.
   */
  useEffect(() => {
    // Log
    logger.logTraceUseEffect('MAP - viewer');

    // GV Prevent double run, due to React's StrictMode in dev.
    if (!hasRun.current && mapElement.current) {
      hasRun.current = true;

      // Create map
      viewer.createMap(mapElement.current, DomHelper.getMapContainer(viewer.mapId));
    }
    // NOTE: `viewer` is included for React exhaustive-deps compliance but does not change during component lifetime.
  }, [viewer]);

  /**
   * Global keyboard shortcut to activate crosshair and focus map.
   */
  useEffect(() => {
    // Log
    logger.logTraceUseEffect('MAP - Keyboard event listener');

    /**
     * Handles global shortcuts and forwards eligible keyboard events to the map.
     */
    const handleGlobalShortcut = (event: KeyboardEvent): void => {
      const activeElement = DomHelper.getActiveElementWithinMap(mapId);

      // Only handle shortcuts while focus is within this specific map instance.
      if (!activeElement) return;

      const isMapFocusShortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'm' && !event.shiftKey && !event.altKey;

      if (isMapFocusShortcut) {
        // Reserve the shortcut in this viewer whether it acts or is blocked: macOS maps Ctrl+M to Return,
        // which would otherwise activate the focused control (e.g. a dialog's close button).
        event.preventDefault();
      }

      if (DomHelper.hasOpenModal(mapId)) return;

      const isTextInputFocused = DomHelper.isInputOrContentEditableElement(activeElement);
      const isMapTargetFocused = mapElement.current?.contains(activeElement) ?? false;
      viewer.notifyMapKeyboardEvent({ keyboardEvent: event, isTextInputFocused, isMapTargetFocused });

      // Ctrl+M (or Cmd+M on Mac)
      if (isMapFocusShortcut) {
        // Only activate if map interaction is not static
        if (mapInteraction !== 'static' && mapElement.current) {
          // Release panel focus traps before transferring focus to the map.
          flushSync((): void => {
            uiController.closeMapControls();
            setShortcutMessage('');
          });

          // Focus intentionally uses preventScroll for fullscreen restore; this shortcut scrolls the map explicitly.
          uiController.focusMapWithCrosshair();
          DomHelper.scrollIfNotVisible(mapElement.current, 'center', 0);
          setShortcutMessage(t('mapctrl.keyboardShortcut.focused'));
        }
      }
    };

    document.addEventListener('keydown', handleGlobalShortcut);

    return (): void => {
      document.removeEventListener('keydown', handleGlobalShortcut);
    };
  }, [viewer, mapInteraction, mapId, uiController, t]);

  /**
   * Updates crosshair activation when Tab changes focus within this map.
   */
  useEffect(() => {
    // Log
    logger.logTraceUseEffect('MAP - Crosshair focus listener');

    /**
     * Updates crosshair activation when Tab changes focus within the map.
     */
    const handleTabFocus = (event: KeyboardEvent): void => {
      if (event.key !== 'Tab') return;

      const activeElement = DomHelper.getActiveElementWithinMap(mapId);
      if (!activeElement || DomHelper.hasOpenModal(mapId)) return;

      const mapFocus = activeElement === mapElement.current;
      if (mapFocus) logger.logInfo(`Map ${mapId} focus and crosshair is enabled`, [mapFocus]);
      uiController.setCrosshairActive(mapFocus);
    };

    document.addEventListener('keyup', handleTabFocus);

    return (): void => {
      document.removeEventListener('keyup', handleTabFocus);
    };
  }, [mapId, uiController]);

  return (
    // ? the map is focusable and needs to be tabbable for keyboard navigation (only when interaction is dynamic)
    <Box
      id={DomHelper.buildMapTargetElementId(mapId)}
      ref={mapElement}
      sx={memoSxClasses.mapContainer}
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- the map region is keyboard-operable (arrow-key panning, crosshair) when interaction is dynamic
      tabIndex={mapInteraction === 'static' ? -1 : 0}
      role="region"
      aria-label={t('map.container', { mapId })}
      onFocus={handleMapFocus}
      onBlur={handleMapBlur}
    >
      <Typography role="status" aria-live="polite" sx={visuallyHidden}>
        {shortcutMessage}
      </Typography>
      {mapLoaded && (
        <>
          {northArrow && <NorthArrow />}
          <NorthPoleFlag />
          <DrawingHint />
          <Crosshair mapTargetElement={mapElement.current!} />
          <ClickMarker />
          <HoverTooltip />
          {overviewShouldBeVisible && viewer.map && <OverviewMap i18n={viewer.getI18nInstance()} />}
        </>
      )}
      {layersAreLoading && (
        <Box sx={{ ...memoSxClasses.progressBar, bottom: mapInteraction === 'static' ? 0 : 40 }}>
          <ProgressBar aria-label={t('map.status.loadingLayers')} />
        </Box>
      )}
    </Box>
  );
}
