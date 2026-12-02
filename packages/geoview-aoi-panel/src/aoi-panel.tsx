import type { TypeWindow } from 'geoview-core/core/types/global-types';
import type { Extent } from 'geoview-core/api/types/map-schema-types';
import { Projection } from 'geoview-core/geo/utils/projection';
import { useStoreMapCurrentProjectionEPSG } from 'geoview-core/core/stores/states/map-state';
import { logger } from 'geoview-core/core/utils/logger';
import { getSxClasses } from './area-of-interest-style';
import { useMapController } from 'geoview-core/core/controllers/use-controllers';
import { useTranslation } from 'geoview-core/core/translation/i18n';
import { useStoreGeoViewMapId } from 'geoview-core/core/stores/geoview-store';
import { DomHelper } from 'geoview-core/core/utils/dom-helper';

/** Props for the AoiPanel component. */
interface AoiPanelProps {
  config: TypeAoiProps;
}

/** Represents a single Area of Interest item. */
interface AoiItem {
  aoiTitle: string;
  imageUrl: string;
  extent: Extent;
}

/** List of Area of Interest items. */
type AoiListItems = AoiItem[];

/** Configuration type for the AOI panel plugin. */
export type TypeAoiProps = {
  isOpen: boolean;
  aoiList: AoiListItems;
  version: string;
};

/**
 * Area of Interest panel component.
 *
 * Displays a grid of cards for each AOI item, allowing the user to zoom and highlight an extent.
 *
 * @param props - The component props
 * @returns The AOI panel element
 */
export function AoiPanel(props: AoiPanelProps): JSX.Element {
  logger.logTraceRender('geoview-aoi-panel/aoi-panel');

  const { config } = props;
  const { aoiList } = config;

  const { cgpv } = window as TypeWindow;
  const { ui } = cgpv;
  const { useCallback } = cgpv.reactUtilities.react;

  const { ButtonBase, Box } = ui.elements;

  const theme = ui.useTheme();
  const sxClasses = getSxClasses(theme);
  const { t } = useTranslation<string>();

  // Store
  const mapId = useStoreGeoViewMapId();
  const mapProjectionEPSG = useStoreMapCurrentProjectionEPSG();
  const mapController = useMapController();

  // #region Handlers

  /**
   * Handles when the user clicks on an AOI card.
   */
  const handleOnClick = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>): void => {
      const aoiItem = aoiList[Number(event.currentTarget.dataset.aoiIndex)];
      if (!aoiItem) return;

      // Project the extent from lonlat to map projection
      const extentInMapProjection = Projection.transformExtentFromProj(
        aoiItem.extent,
        Projection.getProjectionLonLat(),
        Projection.getProjectionFromStringOrNumber(mapProjectionEPSG)
      );

      // Keep the AOI panel open and fit the target into the uncovered map area.
      const padding = DomHelper.Map.getAppBarPanelFitPadding(mapId, 'aoi-panel', mapController.getMapSize());

      // Zoom to extent and highlight
      mapController
        .zoomToExtent(extentInMapProjection, true, { maxZoom: 14, padding })
        .then(() => {
          // Highlight
          mapController.highlightBBox(extentInMapProjection, false);
        })
        .catch((error: unknown) => {
          // Log
          logger.logPromiseFailed('in zoomToLonLatExtentOrCoordinate', error);
        });
    },
    [aoiList, mapProjectionEPSG, mapId, mapController]
  );

  // #endregion

  return (
    <Box sx={sxClasses.aoiCard}>
      {aoiList.map((aoiItem: AoiItem, index: number) => (
        <ButtonBase
          key={aoiItem.aoiTitle}
          data-aoi-index={index}
          aria-label={t('aio.zoomToHighlight', { name: aoiItem.aoiTitle })}
          onClick={handleOnClick}
          disableRipple
          sx={sxClasses.aoiCardButton}
        >
          <Box component="span" className="aoiCardMedia">
            {typeof aoiItem.imageUrl === 'string' && <Box component="img" src={aoiItem.imageUrl} alt="" className="aoiCardThumbnail" />}
          </Box>
          <Box component="span" className="aoiCardTitle">
            {aoiItem.aoiTitle}
          </Box>
        </ButtonBase>
      ))}
    </Box>
  );
}
