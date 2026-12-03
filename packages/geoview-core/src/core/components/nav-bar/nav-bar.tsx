import { useState, useRef, Fragment, useMemo, isValidElement } from 'react';
import type { RefObject } from 'react';

import { useTranslation } from 'react-i18next';

import { useTheme } from '@mui/material/styles';
import type { SxProps } from '@mui/material/styles';

import { ButtonGroup } from '@/ui/button-group/button-group';
import { Box } from '@/ui/layout';
import { IconButton } from '@/ui/icon-button/icon-button';
import { MoreVertIcon, MoreHorizIcon } from '@/ui/icons';
import type { TypeButtonPanel } from '@/ui/panel/panel-types';
import type { SxStyles } from '@/ui/style/types';
import type { NavBarApi } from '@/core/components/nav-bar/nav-bar-api';
import { useStoreUINavbarComponents, useStoreUINavBarButtonPanelVersion, useStoreUIMapInfoExpanded } from '@/core/stores/states/ui-state';
import { useStoreAppDisplayLanguage } from '@/core/stores/states/app-state';
import { useStoreMapConfigEnableRotation, useStoreMapOverviewShouldBeVisible } from '@/core/stores/states/map-state';
import { useStoreGeoViewMapId } from '@/core/stores/geoview-store';
import { DomHelper } from '@/core/utils/dom-helper';
import { logger } from '@/core/utils/logger';
import { translateTooltip } from '@/core/utils/utilities';
import BasemapSelect from './buttons/basemap-select';
import Measurement from './buttons/measurement';
import ZoomIn from './buttons/zoom-in';
import ZoomOut from './buttons/zoom-out';
import Fullscreen from './buttons/fullscreen';
import Home from './buttons/home';
import Location from './buttons/location';
import Projection from './buttons/projection';
import MapRotation from './buttons/map-rotation';
import { getSxClasses } from './nav-bar-style';
import NavbarPanelButton from './nav-bar-panel-button';

/** The properties for the nav-bar component. */
type NavBarProps = {
  /** The nav-bar API instance. */
  api: NavBarApi;
};

/** Valid default navbar button identifiers. */
type DefaultNavbar =
  'fullScreen' | 'location' | 'home' | 'zoomIn' | 'zoomOut' | 'basemapSelect' | 'measurement' | 'projection' | 'mapRotation';
/** A group of button panels indexed by key. */
type NavbarButtonGroup = Record<string, TypeButtonPanel | DefaultNavbar>;
/** All button panel groups indexed by group name. */
type NavButtonGroups = Record<string, NavbarButtonGroup>;

/** Mapping of default navbar identifiers to their component elements. */
const defaultNavbar: Record<DefaultNavbar, JSX.Element> = {
  fullScreen: <Fullscreen />,
  location: <Location />,
  home: <Home />,
  basemapSelect: <BasemapSelect />,
  measurement: <Measurement />,
  projection: <Projection />,
  zoomIn: <ZoomIn />,
  zoomOut: <ZoomOut />,
  mapRotation: <MapRotation />,
};

/**
 * Creates a nav-bar with buttons that can call functions or open custom panels.
 *
 * @param props - The nav-bar properties
 * @returns The nav-bar component
 */
export function NavBar(props: NavBarProps): JSX.Element {
  // Log
  logger.logTraceRender('components/nav-bar/nav-bar');

  const { api: navBarApi } = props;

  // Hooks
  const { t } = useTranslation();
  const theme = useTheme();
  const language = useStoreAppDisplayLanguage();
  const overviewShouldBeVisible = useStoreMapOverviewShouldBeVisible();
  const enableRotation = useStoreMapConfigEnableRotation();
  const isMapInfoExpanded = useStoreUIMapInfoExpanded();

  /**
   * Memoizes style classes for the navbar component.
   */
  const memoSxClasses = useMemo((): SxStyles => {
    // Log
    logger.logTraceUseMemo('NAV-BAR - memoSxClasses', theme);

    return getSxClasses(theme);
  }, [theme]);

  // Store
  const mapId = useStoreGeoViewMapId();
  const navBarComponents = useStoreUINavbarComponents();
  const navBarButtonPanelVersion = useStoreUINavBarButtonPanelVersion();

  // State
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());

  // Refs to the expand/collapse button per group, used to restore focus after toggling (MUI re-render drops it)
  const expandButtonRefsMap = useRef<Record<string, RefObject<HTMLButtonElement | null>>>({});

  /**
   * Gets (creating if needed) the stable ref for a group's expand/collapse button.
   *
   * @param groupName - The name of the group
   * @returns The ref object for the group's expand/collapse button
   */
  function getExpandButtonRef(groupName: string): RefObject<HTMLButtonElement | null> {
    if (!expandButtonRefsMap.current[groupName]) {
      expandButtonRefsMap.current[groupName] = { current: null };
    }
    return expandButtonRefsMap.current[groupName];
  }

  /**
   * Derives button panel groups from config and the NavBar API registry.
   */
  const memoButtonPanelGroups = useMemo<NavButtonGroups>((): NavButtonGroups => {
    // Log
    logger.logTraceUseMemo('NAV-BAR - memoButtonPanelGroups', navBarComponents, navBarButtonPanelVersion, enableRotation);

    // Build built-in button groups from config
    let zoomRotateButtons: NavbarButtonGroup = {};
    if (navBarComponents.includes('zoom')) {
      zoomRotateButtons = { ...zoomRotateButtons, zoomIn: 'zoomIn', zoomOut: 'zoomOut' };
    }
    if (enableRotation && navBarComponents.includes('rotation')) {
      zoomRotateButtons = { ...zoomRotateButtons, mapRotation: 'mapRotation' };
    }

    let displayButtons: NavbarButtonGroup = {};
    if (navBarComponents.includes('fullscreen')) {
      displayButtons = { ...displayButtons, fullScreen: 'fullScreen' };
    }
    if (navBarComponents.includes('location')) {
      displayButtons = { ...displayButtons, location: 'location' };
    }
    if (navBarComponents.includes('home')) {
      displayButtons = { ...displayButtons, home: 'home' };
    }
    if (navBarComponents.includes('basemap-select')) {
      displayButtons = { ...displayButtons, basemapSelect: 'basemapSelect' };
    }
    if (navBarComponents.includes('measurement')) {
      displayButtons = { ...displayButtons, measurement: 'measurement' };
    }
    if (navBarComponents.includes('projection')) {
      displayButtons = { ...displayButtons, projection: 'projection' };
    }

    // Start with built-in groups
    const groups: NavButtonGroups = {
      ...(Object.keys(zoomRotateButtons).length > 0 && { zoom: zoomRotateButtons }),
      ...(Object.keys(displayButtons).length > 0 && { display: displayButtons }),
    };

    // Merge plugin button panels from the NavBar API registry
    Object.entries(navBarApi.buttons).forEach(([groupName, groupButtons]) => {
      if (Object.keys(groupButtons).length > 0) {
        groups[groupName] = { ...groups[groupName], ...groupButtons };
      }
    });

    return groups;
    // navBarButtonPanelVersion triggers re-computation when plugins add/remove button panels
  }, [navBarComponents, navBarButtonPanelVersion, navBarApi.buttons, enableRotation]);

  /**
   * Renders a single button panel or default button.
   *
   * @param buttonPanel - The button panel or default navbar key
   * @param key - The unique key for the element
   * @returns The rendered button panel element, or null if not visible
   */
  function renderButtonPanel(buttonPanel: TypeButtonPanel | DefaultNavbar, key: string): JSX.Element | null {
    if (typeof buttonPanel === 'string') {
      return <Fragment key={`${key}-component`}>{defaultNavbar[buttonPanel]}</Fragment>;
    }

    if (!buttonPanel.button.visible) {
      return null;
    }

    // GV This is specific for NavBar Button Plugins
    // Check if children is a React component that returns a complete button (not just an icon with onClick)
    // If there's an onClick handler, we need to wrap the children in an IconButton
    if (isValidElement(buttonPanel.button.children) && !buttonPanel.panel && !buttonPanel.button.onClick) {
      return <Fragment key={`${key}-component`}>{buttonPanel.button.children}</Fragment>;
    }

    return (
      <Fragment key={`${key}-component`}>
        {!buttonPanel.panel ? (
          <IconButton
            key={buttonPanel.button.id}
            id={buttonPanel.button.id}
            aria-label={t(buttonPanel.button['aria-label'])}
            tooltip={translateTooltip(t, buttonPanel.button.tooltip)}
            tooltipPlacement={buttonPanel.button.tooltipPlacement}
            sx={memoSxClasses.navButton}
            onClick={buttonPanel.button.onClick}
          >
            {buttonPanel.button.children}
          </IconButton>
        ) : (
          <NavbarPanelButton
            buttonPanel={buttonPanel}
            onOpenChange={(isOpen) => {
              navBarApi.setButtonPanelOpen(buttonPanel.buttonPanelId, isOpen);
            }}
          />
        )}
      </Fragment>
    );
  }

  /**
   * Renders a group of button panels with optional expansion.
   *
   * @param buttonPanelGroup - The group of button panels
   * @param groupName - The name of the group
   * @returns The rendered button group element, or null if empty
   */
  function renderButtonPanelGroup(buttonPanelGroup: NavbarButtonGroup, groupName: string): JSX.Element | null {
    if (Object.keys(buttonPanelGroup).length === 0) {
      return null;
    }

    const buttonKeys = Object.keys(buttonPanelGroup);
    const groupConfig = navBarApi.getGroupConfig(groupName);
    // Extract displayName with language support
    const pluginDisplayName = typeof groupConfig.displayName === 'string' ? groupConfig.displayName : groupConfig.displayName?.[language];

    // Three-tier fallback with bilingual support
    const groupDisplayName =
      pluginDisplayName ??
      t(`mapnav.groups.${groupName}`, {
        defaultValue: t('mapnav.groups.generic'),
      });
    const threshold = groupConfig.accordionThreshold ?? 10; // Default threshold for collapse
    const needsExpansion = buttonKeys.length > threshold + 1;

    const isExpanded = expandedGroups.has(groupName);

    // Determine which buttons to show
    const visibleButtonKeys = needsExpansion && !isExpanded ? buttonKeys.slice(0, threshold) : buttonKeys;

    // Single column layout - all visible buttons in one column
    const buttonsPerColumn = visibleButtonKeys.length;

    // Split buttons into columns
    const columns: string[][] = [];
    for (let i = 0; i < visibleButtonKeys.length; i += buttonsPerColumn) {
      columns.push(visibleButtonKeys.slice(i, i + buttonsPerColumn));
    }

    /**
     * Toggles the expansion state of the button group.
     */
    const toggleExpansion = (): void => {
      setExpandedGroups((prev) => {
        const newSet = new Set(prev);
        if (newSet.has(groupName)) {
          newSet.delete(groupName);
        } else {
          newSet.add(groupName);
        }
        return newSet;
      });

      // Restore focus after MUI's re-render drops it
      requestAnimationFrame(() => getExpandButtonRef(groupName).current?.focus());
    };

    return (
      <Box key={groupName} sx={memoSxClasses.navBtnGroupColumns}>
        {columns.map((columnKeys, columnIndex) => (
          <ButtonGroup
            // eslint-disable-next-line react/no-array-index-key
            key={`${groupName}-column-${columnIndex}`}
            aria-label={groupDisplayName}
            variant="contained"
            sx={[memoSxClasses.navBtnGroup, memoSxClasses.navBtnGroupMultiColumn] as SxProps}
            orientation="vertical"
          >
            {columnKeys.map((buttonPanelKey) => {
              const buttonPanel: TypeButtonPanel | DefaultNavbar = buttonPanelGroup[buttonPanelKey];
              return renderButtonPanel(buttonPanel, buttonPanelKey);
            })}

            {/* Add expand button to the last column when collapsed */}
            {needsExpansion && columnIndex === columns.length - 1 && (
              <IconButton
                key={`expand-${groupName}`}
                iconRef={getExpandButtonRef(groupName)}
                aria-label={
                  isExpanded
                    ? t('mapnav.collapseGroup', { groupName: groupDisplayName })
                    : t('mapnav.expandGroup', { groupName: groupDisplayName })
                }
                tooltipPlacement="left"
                sx={memoSxClasses.navButton}
                onClick={toggleExpansion}
              >
                {isExpanded ? <MoreHorizIcon /> : <MoreVertIcon />}
              </IconButton>
            )}
          </ButtonGroup>
        ))}
      </Box>
    );
  }

  return (
    <Box
      id={DomHelper.buildNavBarId(mapId)}
      role="group"
      aria-label={t('mapnav.ariarole')}
      sx={
        [
          memoSxClasses.navBarContainer,
          overviewShouldBeVisible && memoSxClasses.navBarContainerWithOverview,
          memoSxClasses.navBarContainerMultiColumn,
          isMapInfoExpanded && memoSxClasses.navBarContainerWithExpandedMapInfo,
        ] as SxProps
      }
    >
      {Object.keys(memoButtonPanelGroups).map((key) => renderButtonPanelGroup(memoButtonPanelGroups[key], key))}
    </Box>
  );
}
