import { useTranslation } from 'react-i18next';
import { useTheme, useMediaQuery } from '@mui/material';
import { useCallback, useMemo } from 'react';
import { Box } from '@/ui/layout';
import { Switch } from '@/ui/switch/switch';
import { Tooltip } from '@/ui/tooltip/tooltip';
import {
  useStoreLayerDisplayState,
  useStoreLayerAllLayersVisibleToggle,
  useStoreLayerAllLayersCollapsedToggle,
  useStoreLayerAreLayersLoading,
  useStoreLayerHasCollapsibleLayersToggle,
  useStoreLayerHasNonErrorLayersToggle,
} from '@/core/stores/states/layer-state';
import { useStoreGeoViewMapId } from '@/core/stores/geoview-store';
import { logger } from '@/core/utils/logger';

import type { TypeContainerBox } from '@/core/types/global-types';
import type { SxProps } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { useLayerController } from '@/core/controllers/use-controllers';
import { getToggleAllStyles } from './toggle-all-style';

/** The properties for the toggle all component. */
interface ToggleAllProps {
  /** The source panel triggering the toggle. */
  source: 'layers' | 'legend';
  /** The type of container box. */
  containerType: TypeContainerBox;
}

/**
 * Renders toggle switches to control visibility and collapse state of all layers.
 *
 * @param props - The toggle all properties
 * @returns The toggle all component
 */
export function ToggleAll({ source, containerType }: ToggleAllProps): JSX.Element {
  // Log
  logger.logTraceRender('components/toggle-all/toggle');

  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('md'));
  const { t } = useTranslation<string>();

  /**
   * Computes the style classes for the toggle all component.
   */
  const memoToggleAllStyles = useMemo((): SxProps<Theme> => {
    logger.logTraceUseMemo('TOGGLE_ALL - memoToggleAllStyles');
    return getToggleAllStyles(theme);
  }, [theme]);

  // Store
  const mapId = useStoreGeoViewMapId();
  const displayState = useStoreLayerDisplayState();
  const allLayersVisible = useStoreLayerAllLayersVisibleToggle();
  const allLayersCollapsed = useStoreLayerAllLayersCollapsedToggle();
  const layersAreLoading = useStoreLayerAreLayersLoading();
  const hasCollapsibleLayers = useStoreLayerHasCollapsibleLayersToggle();
  const hasNonErrorLayers = useStoreLayerHasNonErrorLayersToggle();
  const layerController = useLayerController();

  /**
   * Handles when the user toggles the visibility switch.
   */
  const handleVisibilityToggle = useCallback((): void => {
    layerController.setAllLayersVisibilityExceptBasemaps(!allLayersVisible);
  }, [allLayersVisible, layerController]);

  /**
   * Handles when the user toggles the collapse switch.
   */
  const handleCollapseToggle = useCallback((): void => {
    layerController.setAllLayerCollapsed(!allLayersCollapsed);
  }, [allLayersCollapsed, layerController]);

  // TODO Hide this component until all layers have loaded the first time.
  // TO.DOCONT May require something external as a useRef for the first time the !layerAreLoading didn't work
  // TO.DOCONT There's an odd interaction going on where the map initially has no layers (!layersAreLoading) and then starts loading the layers (layersAreLoading)
  // TO.DOCONT So need something more stable from the state
  return (
    <Box id={`${mapId}-${containerType}-${source}-toggle-all`} sx={memoToggleAllStyles}>
      {hasNonErrorLayers && (source === 'legend' || displayState === 'view') && (
        <Tooltip title={t('toggleAll.showTooltip')} placement="top" describeChild>
          <span>
            <Switch
              size={isSmallScreen ? 'small' : 'medium'}
              checked={allLayersVisible}
              onChange={handleVisibilityToggle}
              label={t('toggleAll.show')}
              disabled={layersAreLoading}
              disableRipple
            />
          </span>
        </Tooltip>
      )}
      {hasCollapsibleLayers && (source === 'legend' || displayState === 'view') && (
        <Tooltip title={t('toggleAll.collapseTooltip')} placement="top" describeChild>
          <span>
            <Switch
              size={isSmallScreen ? 'small' : 'medium'}
              checked={allLayersCollapsed}
              onChange={handleCollapseToggle}
              label={t('toggleAll.collapse')}
              disableRipple
            />
          </span>
        </Tooltip>
      )}
    </Box>
  );
}
