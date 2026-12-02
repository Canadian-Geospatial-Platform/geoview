import { useMemo, useCallback, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme, useMediaQuery } from '@mui/material';
import { getSxClasses } from './details-style';

import { List } from '@/ui/list/list';
import { ListItem } from '@/ui/list/list-item';
import { Box } from '@/ui/layout';
import { Typography } from '@/ui/typography/typography';
import { Switch } from '@/ui/switch/switch';
import { Tooltip } from '@/ui/tooltip/tooltip';
import { CircularProgressBase } from '@/ui/circular-progress/circular-progress-base';
import type { TypeFeatureInfoEntry, TypeMapMouseInfo } from '@/api/types/map-schema-types';
import {
  useStoreDetailsLayerDataArrayFeature,
  useStoreDetailsCoordinateInfoEnabled,
  useStoreDetailsQueryStatus,
  LAYER_PATH_COORDINATE_INFO,
} from '@/core/stores/states/feature-info-state';
import { useStoreMapClickCoordinates } from '@/core/stores/states/map-state';
import { GeoUtilities } from '@/geo/utils/utilities';
import { logger } from '@/core/utils/logger';
import { useMapController } from '@/core/controllers/use-controllers';

/** Coordinate data extracted from the feature info. */
type CoordinateData = {
  /** The latitude value, if a map location has been clicked. */
  lat?: number;
  /** The longitude value, if a map location has been clicked. */
  lng?: number;
  /** Optional UTM zone string. */
  utmZone?: string;
  /** Optional easting value. */
  easting?: string;
  /** Optional northing value. */
  northing?: string;
  /** Optional NTS mapsheet identifier. */
  ntsMapsheet?: string;
  /** Optional elevation value. */
  elevation?: string;
};

/**
 * Returns a field value from a coordinate feature.
 *
 * @param feature - The coordinate feature
 * @param fieldName - The coordinate field name
 * @returns The field value as a string, when available
 */
function getCoordinateFeatureField(feature: TypeFeatureInfoEntry | undefined, fieldName: string): string | undefined {
  const field = feature?.fieldInfo[fieldName];
  return field?.value?.toString();
}

/**
 * Extracts coordinate data from the map click and coordinate feature.
 *
 * @param feature - The coordinate feature
 * @param clickCoordinates - The most recent map click coordinates
 * @returns The coordinate data used by the panel
 */
function getCoordinateData(feature: TypeFeatureInfoEntry | undefined, clickCoordinates: TypeMapMouseInfo | undefined): CoordinateData {
  return {
    lat: clickCoordinates ? parseFloat(clickCoordinates.lonlat[1]?.toString() || '0') : undefined,
    lng: clickCoordinates ? parseFloat(clickCoordinates.lonlat[0]?.toString() || '0') : undefined,
    utmZone: getCoordinateFeatureField(feature, 'utmZone'),
    easting: getCoordinateFeatureField(feature, 'easting'),
    northing: getCoordinateFeatureField(feature, 'northing'),
    ntsMapsheet: getCoordinateFeatureField(feature, 'ntsMapsheet'),
    elevation: getCoordinateFeatureField(feature, 'elevation'),
  };
}

/**
 * Formats a decimal coordinate with its hemisphere marker.
 *
 * @param value - The coordinate value
 * @param positiveDirection - The marker for non-negative values
 * @param negativeDirection - The marker for negative values
 * @param absolute - Whether to format the absolute coordinate value
 * @returns The formatted coordinate or a placeholder when no coordinate is available
 */
function formatDecimalCoordinate(
  value: number | undefined,
  positiveDirection: string,
  negativeDirection: string,
  absolute = false
): string {
  if (value === undefined) return '-';
  return `${(absolute ? Math.abs(value) : value).toFixed(6)}° ${value >= 0 ? positiveDirection : negativeDirection}`;
}

/**
 * Formats a DMS coordinate or a placeholder when no coordinate is available.
 *
 * @param value - The coordinate value
 * @returns The formatted coordinate or a placeholder when no coordinate is available
 */
function formatDmsCoordinate(value: number | undefined): string {
  return value !== undefined ? GeoUtilities.coordFormatDMS(value) : '-';
}

/**
 * Creates the coordinate info toggle switch component.
 *
 * @returns The coordinate info switch
 */
export function CoordinateInfoSwitch(): JSX.Element {
  // Log
  logger.logTraceRender('components/details/coordinate-info');

  const { t } = useTranslation();
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('md'));

  // Store
  const coordinateInfoEnabled = useStoreDetailsCoordinateInfoEnabled();
  const mapController = useMapController();

  // AbortController ref — aborts any in-flight coordinate info fetch on unmount or re-toggle
  const abortControllerRef = useRef<AbortController | null>(null);

  /**
   * Handles toggling the coordinate info switch.
   */
  const handleCoordinateInfoToggle = useCallback((): void => {
    // Abort any in-flight request
    abortControllerRef.current?.abort();

    // Create a new AbortController for this toggle
    const controller = new AbortController();
    abortControllerRef.current = controller;

    // Toggle the state
    mapController.toggleCoordinateInfoEnabled(controller.signal);
  }, [mapController]);

  /**
   * Aborts the previous coordinate info request on unmount.
   */
  useEffect(() => {
    logger.logTraceUseEffect('COORDINATE-INFO - abort on unmount');
    return (): void => {
      abortControllerRef.current?.abort();
    };
  }, []);

  return (
    <Tooltip title={t('details.toggleCoordinateInfo')} placement="top">
      <span>
        <Switch
          className="coordinate-info-toggle"
          size={isSmallScreen ? 'small' : 'medium'}
          checked={coordinateInfoEnabled}
          onChange={handleCoordinateInfoToggle}
          label={t('details.showCoordinateInfo')}
        />
      </span>
    </Tooltip>
  );
}

/**
 * Creates the coordinate info panel component.
 *
 * @returns The coordinate info panel
 */
export function CoordinateInfo(): JSX.Element {
  // Log
  logger.logTraceRender('components/details/coordinate-info');

  const { t } = useTranslation();
  const theme = useTheme();
  const memoSxClasses = useMemo(() => {
    logger.logTraceUseMemo('COORDINATE-INFO - memoSxClasses', theme);
    return getSxClasses(theme);
  }, [theme]);

  // Store
  const clickCoordinates = useStoreMapClickCoordinates();
  const feature = useStoreDetailsLayerDataArrayFeature();
  const layerQueryStatus = useStoreDetailsQueryStatus(LAYER_PATH_COORDINATE_INFO);
  const spinning = layerQueryStatus === 'processing';

  /**
   * Memoizes the parsed coordinate data from the feature.
   */
  const memoCoordinateData = useMemo((): CoordinateData => {
    logger.logTraceUseMemo('COORDINATE-INFO - memoCoordinateData', feature, clickCoordinates);
    return getCoordinateData(feature, clickCoordinates);
  }, [feature, clickCoordinates]);

  const { lat, lng, utmZone, easting, northing, ntsMapsheet, elevation } = memoCoordinateData;

  return (
    <Box sx={memoSxClasses.rightPanelContainer} className="guide-content-container coordinate-info-content">
      <Box sx={memoSxClasses.coordinateInfoContainer}>
        <List>
          <ListItem sx={memoSxClasses.coordinateInfoSection}>
            <Typography variant="subtitle1" sx={memoSxClasses.coordinateInfoSectionTitle}>
              {t('details.geographicCoordinates')}
            </Typography>
            <Box sx={memoSxClasses.coordinateInfoContent}>
              <Typography>{t('details.degreesDecimal')}:</Typography>
              <Box sx={memoSxClasses.coordinateInfoSubContent}>
                <Typography>
                  {t('details.latitude')}: {formatDecimalCoordinate(lat, 'N', 'S')}
                </Typography>
                <Typography>
                  {t('details.longitude')}: {formatDecimalCoordinate(lng, 'E', 'W', true)}
                </Typography>
              </Box>
              <Typography>{t('details.degreesMinutesSeconds')}:</Typography>
              <Box sx={memoSxClasses.coordinateInfoSubContent}>
                <Typography>
                  {t('details.latitude')}: {formatDmsCoordinate(lat)}
                </Typography>
                <Typography>
                  {t('details.longitude')}: {formatDmsCoordinate(lng)}
                </Typography>
              </Box>
            </Box>
          </ListItem>

          <ListItem sx={memoSxClasses.coordinateInfoSection}>
            <Typography variant="subtitle1" sx={memoSxClasses.coordinateInfoSectionTitle}>
              {t('details.utmCoordinates')}
            </Typography>
            {spinning && <CircularProgressBase size={20} />}
            {!spinning && utmZone && (
              <Box sx={memoSxClasses.coordinateInfoContent}>
                <Typography>
                  {t('details.zone')}: {utmZone}
                </Typography>
                <Typography>
                  {t('details.easting')}: {easting}
                </Typography>
                <Typography>
                  {t('details.northing')}: {northing}
                </Typography>
              </Box>
            )}
          </ListItem>

          <ListItem sx={memoSxClasses.coordinateInfoSection}>
            <Typography variant="subtitle1" sx={memoSxClasses.coordinateInfoSectionTitle}>
              {t('details.ntsMapsheet')}
            </Typography>
            {spinning && <CircularProgressBase size={20} />}
            {!spinning && ntsMapsheet && (
              <Box sx={memoSxClasses.coordinateInfoContent}>
                {ntsMapsheet.split('\n').map((line) => (
                  <Typography key={line}>{line}</Typography>
                ))}
              </Box>
            )}
          </ListItem>

          <ListItem sx={memoSxClasses.coordinateInfoSection}>
            <Typography variant="subtitle1" sx={memoSxClasses.coordinateInfoSectionTitle}>
              {t('details.elevation')}
            </Typography>
            {spinning && <CircularProgressBase size={20} />}
            {!spinning && elevation && (
              <Box sx={memoSxClasses.coordinateInfoContent}>
                <Typography>{elevation}</Typography>
              </Box>
            )}
          </ListItem>

          {/* {declination && (
            <ListItem sx={memoSxClasses.coordinateInfoSection}>
              <Typography variant="subtitle1" sx={memoSxClasses.coordinateInfoSectionTitle}>
                {t('details.declination')}
              </Typography>
              <Box sx={memoSxClasses.coordinateInfoDeclinationContent}>
                <Typography>{declination}</Typography>
              </Box>
            </ListItem>
          )} */}
        </List>
      </Box>
    </Box>
  );
}
