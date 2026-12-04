import type { ReactNode, Ref } from 'react';
import { forwardRef, useCallback, useImperativeHandle, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { useTheme } from '@mui/material/styles';

import { Typography } from '@/ui/typography/typography';
import type { LayerListEntry } from './layer-list';
import { LayerList } from './layer-list';
import type { ResponsiveGridLayoutExposedMethods } from './responsive-grid-layout';
import { ResponsiveGridLayout } from './responsive-grid-layout';
import type { TypeContainerBox } from '@/core/types/global-types';
import { CONTAINER_TYPE } from '@/core/utils/constant';
import { logger } from '@/core/utils/logger';
import { useStoreLayerName } from '@/core/stores/states/layer-state';
import { useStoreAppIsCrosshairsActive } from '@/core/stores/states/app-state';
import { useStoreGeoViewMapId } from '@/core/stores/geoview-store';
import { useUIController } from '@/core/controllers/use-controllers';
import { LAYER_PATH_COORDINATE_INFO } from '@/core/stores/states/feature-info-state';
import { DomHelper } from '@/core/utils/dom-helper';
import { composeSxProps } from '@/ui/style/types';
import type { SxStyles } from '@/ui/style/types';
import { getSxClasses } from './layout-style';

/** Properties for the Layout component. */
interface LayoutProps {
  children?: ReactNode;
  layoutSwitch?: ReactNode; // Only Coordinate info switch at the moment
  guideContentIds?: string[];
  layerList: LayerListEntry[];
  selectedLayerPath: string | undefined;
  onLayerListClicked: (layer: LayerListEntry) => void;
  onIsEnlargeClicked?: (isEnlarge: boolean) => void;
  onGuideIsOpen?: (isGuideOpen: boolean) => void;
  onRightPanelClosed?: () => void;
  /** Element to focus when the sub-panel closes and no layer opened it. */
  closeFocusFallbackId?: string;
  onRightPanelVisibilityChanged?: (isVisible: boolean) => void;
  onFullScreenChanged?: (isFullScreen: boolean) => void;
  containerType: TypeContainerBox;
  titleFullscreen: string;
  hideEnlargeBtn?: boolean;
  toggleMode?: boolean;
  /** Allows automatically opened content to take focus without affecting explicit user navigation. */
  focusOnEntry?: boolean;
  /** Compact mode for the collapsed app-bar icon view: hides the list section headings and the "no layers" instructions item. */
  compact?: boolean;
  /** Omits the available-layers heading for non-layer lists such as Guide topics. */
  hideAvailableHeading?: boolean;
}

/** Methods exposed by the Layout component via ref. */
interface LayoutExposedMethods {
  /**
   * Shows or hides the right panel.
   *
   * Note: This directly sets panel visibility without triggering cleanup callbacks.
   * Use closeRightPanel() when hiding to ensure proper focus-trap cleanup.
   */
  showRightPanel: (visible: boolean) => void;
  /** Closes the right panel. Focus restoration handled via onRightPanelClosed callback. */
  closeRightPanel: () => void;
}

/**
 * Creates a two-panel layout with a layer list on the left and content on the right.
 *
 * @param props - Layout properties
 * @param ref - Ref exposing showRightPanel method
 * @returns The two-panel layout element
 */
const Layout = forwardRef(
  (
    {
      children,
      layoutSwitch,
      guideContentIds,
      layerList,
      selectedLayerPath,
      onLayerListClicked,
      onIsEnlargeClicked,
      onGuideIsOpen,
      onRightPanelClosed,
      closeFocusFallbackId,
      onRightPanelVisibilityChanged,
      onFullScreenChanged,
      containerType,
      titleFullscreen,
      hideEnlargeBtn,
      toggleMode = false,
      focusOnEntry,
      compact = false,
      hideAvailableHeading = false,
    }: LayoutProps,
    ref: Ref<LayoutExposedMethods>
  ) => {
    logger.logTraceRender('components/common/layout');

    // Hooks
    const responsiveLayoutRef = useRef<ResponsiveGridLayoutExposedMethods>(null);
    const theme = useTheme();
    const { t } = useTranslation();
    let layerName = useStoreLayerName(selectedLayerPath!);
    if (!layerName && selectedLayerPath === LAYER_PATH_COORDINATE_INFO) {
      layerName = t('details.coordinateInfoTitle');
    }
    const uiController = useUIController();
    const mapId = useStoreGeoViewMapId();
    const isCrosshairsActive = useStoreAppIsCrosshairsActive();

    /** Memoizes the layout styles for the current theme. */
    const memoSxClasses = useMemo((): SxStyles => {
      logger.logTraceUseMemo('LAYOUT - memoSxClasses', theme);
      return getSxClasses(theme);
    }, [theme]);

    // #region Handlers

    /**
     * Selects a layer from the left panel and shows the right panel.
     *
     * @param layer - The selected layer entry
     */
    const handleLayerChange = useCallback(
      (layer: LayerListEntry): void => {
        onLayerListClicked?.(layer);

        // Close the guide when selecting a new layer to show content
        responsiveLayoutRef.current?.closeGuide();

        // Show the panel (hiding the layers list in the process if we're on mobile)
        responsiveLayoutRef.current?.setIsRightPanelVisible(true);

        // Focus is deferred inside setRightPanelFocus with requestAnimationFrame
        responsiveLayoutRef.current?.setRightPanelFocus();

        if (containerType === CONTAINER_TYPE.FOOTER_BAR) {
          DomHelper.scrollFooterIntoViewAfterResize(mapId);
        }
      },
      [onLayerListClicked, containerType, mapId]
    );

    // #endregion Handlers

    /**
     * Memoized layer list component for the left panel.
     */
    const memoLayerList = useMemo((): JSX.Element => {
      logger.logTraceUseMemo('LAYOUT - memoLayerList', selectedLayerPath, handleLayerChange, layerList);

      return (
        <LayerList
          selectedLayerPath={selectedLayerPath}
          onListItemClick={handleLayerChange}
          layerList={layerList}
          compact={compact}
          hideAvailableHeading={hideAvailableHeading}
        />
      );
    }, [selectedLayerPath, handleLayerChange, layerList, compact, hideAvailableHeading]);

    /**
     * Memoized layer title component for the right panel header.
     */
    const memoLayerTitle = useMemo((): JSX.Element | null => {
      logger.logTraceUseMemo(
        'LAYOUT - memoLayerTitle',
        containerType,
        layerName,
        theme.breakpoints,
        theme.typography.h3.fontSize,
        toggleMode
      );

      if (!layerName) return null; // Don't render when no layer selected

      // clamping code copied from https://tailwindcss.com/docs/line-clamp
      const sxClasses = composeSxProps(
        containerType === CONTAINER_TYPE.APP_BAR ? memoSxClasses.layerTitleAppBar : memoSxClasses.layerTitleFooterBar,
        !toggleMode && memoSxClasses.layerTitleWithoutToggle
      );

      return (
        <Typography sx={sxClasses} component="h3" variant="h4">
          {layerName}
        </Typography>
      );
    }, [containerType, layerName, theme.breakpoints, theme.typography.h3.fontSize, toggleMode, memoSxClasses]);

    // Expose methods to parent component
    useImperativeHandle(ref, () => ({
      showRightPanel: (visible: boolean) => {
        responsiveLayoutRef.current?.setIsRightPanelVisible(visible);
      },
      closeRightPanel: () => {
        responsiveLayoutRef.current?.closeRightPanel();
      },
    }));

    /**
     * Restores focus to the active crosshair, selected layer, optional fallback, or default no-focus target.
     */
    const handleRightPanelClosed = useCallback((): void => {
      onRightPanelClosed?.();

      const selectedLayer = selectedLayerPath ? layerList.find((layer) => layer.layerPath === selectedLayerPath) : undefined;
      let focusRestoreElementId: string;
      if (isCrosshairsActive) {
        focusRestoreElementId = DomHelper.buildMapTargetElementId(mapId);
      } else if (selectedLayer?.layerUniqueId) {
        focusRestoreElementId = selectedLayer.layerUniqueId;
      } else if (!selectedLayerPath && closeFocusFallbackId) {
        // Automatically opened content has no opening layer to restore focus to.
        focusRestoreElementId = closeFocusFallbackId;
      } else {
        focusRestoreElementId = 'no-focus';
      }

      uiController.disableFocusTrap(focusRestoreElementId);
    }, [onRightPanelClosed, selectedLayerPath, layerList, isCrosshairsActive, mapId, uiController, closeFocusFallbackId]);

    return (
      <ResponsiveGridLayout
        ref={responsiveLayoutRef}
        leftTop={layoutSwitch}
        leftMain={memoLayerList}
        rightTop={memoLayerTitle}
        rightMain={children}
        guideContentIds={guideContentIds}
        onIsEnlargeClicked={onIsEnlargeClicked}
        onGuideIsOpen={onGuideIsOpen}
        onRightPanelClosed={handleRightPanelClosed}
        onRightPanelVisibilityChanged={onRightPanelVisibilityChanged}
        onFullScreenChanged={onFullScreenChanged}
        hideEnlargeBtn={hideEnlargeBtn}
        containerType={containerType}
        titleFullscreen={titleFullscreen}
        toggleMode={toggleMode}
        focusOnEntry={focusOnEntry}
      />
    );
  }
);

export { Layout };
export type { LayoutExposedMethods };
