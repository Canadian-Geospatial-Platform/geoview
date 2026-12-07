import type { TypeDisplayLanguage, TypeDisplayTheme } from '@/api/types/map-schema-types';
import { AbstractMapViewerController } from '@/core/controllers/base/abstract-map-viewer-controller';
import type { ControllerRegistry } from '@/core/controllers/base/controller-registry';
import { type FocusItemProps, type TypeFooterTabEntry } from '@/core/stores/states/ui-state';
import { type TypeDrawingHint } from '@/core/stores/states/app-state';
import type { TimeIANA } from '@/core/utils/date-mgt';
import type { TypeHTMLElement } from '@/core/types/global-types';
import type { SnackbarType } from '@/core/utils/notifications';
import type { NotificationDetailsType } from '@/core/components/notifications/notifications';
import type { UIDomain } from '@/core/domains/ui-domain';
import type { MapViewer } from '@/geo/map/map-viewer';
/**
 * Controller responsible for managing the UI state interactions.
 *
 * Extends AbstractMapViewerController and delegates state mutations to the UIStateAdaptor.
 */
export declare class UIController extends AbstractMapViewerController {
    #private;
    /**
     * Creates an instance of UIController.
     *
     * @param mapViewer - The map viewer instance
     * @param controllerRegistry - The controller registry for accessing sibling controllers
     * @param uiDomain - The UI domain instance
     */
    constructor(mapViewer: MapViewer, controllerRegistry: ControllerRegistry, uiDomain: UIDomain);
    /**
     * Hooks the controller into action.
     */
    protected onHook(): void;
    /**
     * Unhooks the controller from the action.
     */
    protected onUnhook(): void;
    /**
     * Gets the current display language.
     *
     * @returns The current display language
     */
    getDisplayLanguage(): TypeDisplayLanguage;
    /**
     * Shows a tab button in the footer bar.
     *
     * @param tab - The tab identifier to show
     */
    showTabButton(tab: string): void;
    /**
     * Hides a tab button in the footer bar.
     *
     * @param tab - The tab identifier to hide
     */
    hideTabButton(tab: string): void;
    /**
     * Adds a tab to the footer bar with the given properties.
     *
     * @param tab - The properties of the tab to add
     */
    addFooterTab(tab: TypeFooterTabEntry): void;
    /**
     * Removes a tab from the footer bar by its identifier.
     *
     * @param id - The identifier of the tab to remove
     */
    removeFooterTab(id: string): void;
    /**
     * Sets the active footer bar tab.
     *
     * @param tab - The tab identifier to activate, or undefined to deactivate
     * @param open - Whether the footer bar should be open after activating the tab
     */
    setActiveFooterBarTab(tab: string | undefined, open?: boolean): void;
    /**
     * Reveals the footer without moving focus, unless crosshair navigation must preserve the map interaction.
     */
    scrollFooterIntoView(): void;
    /**
     * Adds an app-bar panel id to the store, which will make the app-bar show the corresponding panel.
     *
     * @param id - The id of the panel to be added and shown in the app-bar
     */
    addAppBarPanelId(id: string): void;
    /**
     * Removes an app-bar panel id from the store, which will make the app-bar hide the corresponding panel.
     *
     * @param id - The id of the panel to be removed and hidden in the app-bar
     */
    removeAppBarPanelId(id: string): void;
    /**
     * Sets the active app bar tab with its open and focus trap states.
     *
     * @param tab - The tab identifier to activate, or undefined to deactivate
     * @param isOpen - Whether the tab panel is open
     * @param isFocusTrapped - Whether focus should be trapped in the panel
     */
    setActiveAppBarTab(tab: string | undefined, isOpen: boolean, isFocusTrapped: boolean): void;
    /**
     * Sets the footer bar open state.
     *
     * @param isOpen - Whether the footer bar is open
     */
    setFooterBarIsOpen(isOpen: boolean): void;
    /**
     * Bumps the nav-bar button panel version to trigger a re-render in the nav-bar component when button panels are
     * added or removed without necessarily adding or removing a panel id (ex: when all buttons are removed from a panel
     * but the panel itself is not removed from the store to avoid losing its state).
     * This is a workaround and eventually the store structure should be refactored to better accommodate button panel
     * state and avoid this type of workaround.
     */
    bumpNavBarButtonPanelVersion(): void;
    /**
     * Sets or cancels the scoped Escape return target on the existing focus item.
     *
     * @param escapeReturn - The scoped return target, or undefined to cancel it
     */
    setFocusEscapeReturn(escapeReturn: FocusItemProps['escapeReturn']): void;
    /**
     * Releases focus ownership and requests restoration when the originating container closes via Escape.
     *
     * @param containerId - The container being dismissed
     * @returns Whether this dismissal consumed a scoped Escape return target
     */
    restoreFocusOnEscape(containerId: string): boolean;
    /**
     * Enables the focus trap with the given focus item properties.
     *
     * @param uiFocus - The focus item properties to apply
     */
    enableFocusTrap(uiFocus: FocusItemProps): void;
    /**
     * Disables the focus trap and optionally returns focus to a callback element.
     *
     * @param callbackElementId - Optional element ID to return focus to
     */
    disableFocusTrap(callbackElementId?: string): void;
    /**
     * Completes a focus restoration request handled by the UI shell.
     *
     * @param requestId - The identifier of the completed request
     */
    completeFocusRestore(requestId: number): void;
    /**
     * Sets the active state of the GeoView focus trap.
     *
     * @param active - Whether the GeoView trap is active
     */
    setActiveTrapGeoView(active: boolean): void;
    /**
     * Sets the footer panel resize value.
     *
     * @param value - The resize value
     */
    setFooterPanelResizeValue(value: number): void;
    /**
     * Sets the map info bar expanded state.
     *
     * Affects nav-bar positioning to avoid overlap when the info bar expands.
     *
     * @param expanded - Whether the map info bar is expanded
     */
    setMapInfoExpanded(expanded: boolean): void;
    /**
     * Sets the circular progress indicator state.
     *
     * @param active - Whether the circular progress is active
     */
    setCircularProgress(active: boolean): void;
    /**
     * Sets the display language and reloads dependent resources.
     *
     * Resets the basemap, recreates the guide, and removes all notifications
     * to ensure consistent language across the application.
     *
     * @param lang - The display language to set
     * @returns A promise that resolves when all language-dependent resources have been reloaded
     */
    setDisplayLanguage(lang: TypeDisplayLanguage): Promise<void>;
    /**
     * Sets the display theme.
     *
     * @param theme - The display theme to set
     */
    setDisplayTheme(theme: TypeDisplayTheme): void;
    /**
     * Sets the display date timezone after validation.
     *
     * @param displayDateTimezone - The IANA timezone identifier to set
     * @throws {InvalidTimezoneError} When the time zone is not a valid or supported IANA identifier
     */
    setDisplayDateTimezone(displayDateTimezone: TimeIANA): void;
    /**
     * Sets the crosshair active state and updates WCAG map interactions accordingly.
     *
     * @param active - Whether the crosshair is active
     */
    setCrosshairActive(active: boolean): void;
    /**
     * Closes map-control popovers and releases their focus trap without restoring caller focus.
     */
    closeMapPopovers(): void;
    /**
     * Closes app-bar panels and map popovers without restoring their triggers or changing footer panels.
     */
    closeMapControls(): void;
    /**
     * Focuses the map and activates the crosshair.
     */
    focusMapWithCrosshair(): void;
    /**
     * Returns focus to the measurement button.
     *
     * Does nothing unless the map itself has focus, and not in fullscreen, where Escape exits fullscreen instead.
     */
    focusMeasurementButton(): void;
    /**
     * Sets the current on-map drawing instructions.
     *
     * @param drawingHint - The drawing type and whether its sketch has started
     */
    setDrawingHint(drawingHint: TypeDrawingHint): void;
    /**
     * Activates or deactivates WCAG keyboard map interactions (pan and zoom).
     *
     * @param active - Whether to activate or deactivate keyboard interactions
     */
    setActiveMapInteractionWCAG(active: boolean): void;
    /**
     * Replaces the keyboard pan interaction with a new one using the specified pixel delta.
     *
     * @param panDelta - The pixel delta for keyboard panning
     */
    setMapKeyboardPanInteractions(panDelta: number): void;
    /**
     * Toggles the fullscreen state.
     *
     * When entering fullscreen, saves the current view (center, resolution, rotation) and requests native fullscreen on the provided element.
     * When native fullscreen is unavailable (e.g. iPhone, or an iframe without fullscreen permission) or the request is rejected,
     * the viewer fills the browser viewport instead (fallback mode); browser chrome may remain visible.
     * When exiting, only asks the browser to leave native fullscreen; the view is handled once the browser reports the exit
     * (same path for the fullscreen button, the `Esc` key and this API). The fallback mode exits immediately. If the user did not
     * change the view while in fullscreen, the saved view is restored exactly; otherwise the current center and resolution are kept.
     * Calls that do not change the state (entering while active, exiting while inactive) are ignored.
     *
     * @param status - Whether to enter or exit fullscreen
     * @param element - Optional HTML element to make fullscreen (required to enter fullscreen)
     */
    setFullScreen(status: boolean, element?: TypeHTMLElement): void;
    /**
     * Adds a snackbar message of the specified type.
     *
     * @param type - The snackbar type (info, success, warning, or error)
     * @param messageKey - The translation key for the message
     * @param messageParams - Optional parameters for message interpolation
     */
    addMessage(type: SnackbarType, messageKey: string, messageParams?: Record<string, unknown>): void;
    /**
     * Displays a detailed INFO message in the snackbar while grouping a separate generic message in the notification panel.
     *
     * High-frequency progress updates (e.g. a large export) would otherwise flood the notification panel with one entry
     * per update. The snackbar carries live detail (e.g. a count) while the panel regroups every update into a single entry.
     *
     * INFO-only by design: the grouped panel entry does not increment the unread badge, so warnings and errors must stay
     * ungrouped via `addMessage('warning'/'error', …)` so each one is individually surfaced and counted.
     *
     * @param snackbarKey - The translation key shown in the snackbar (detailed)
     * @param snackbarParams - Parameters for the snackbar message
     * @param notificationKey - The translation key added to the notification panel (generic)
     * @param notificationParams - Optional parameters for the notification-panel message
     */
    addInfoDetailedSnackbar(snackbarKey: string, snackbarParams: Record<string, unknown>, notificationKey: string, notificationParams?: Record<string, unknown>): void;
    /**
     * Adds a notification to the notification center.
     *
     * @param notification - The notification details to add
     */
    addNotification(notification: NotificationDetailsType): void;
    /**
     * Removes a notification by its key.
     *
     * @param key - The notification key to remove
     */
    removeNotification(key: string): void;
    /** Removes all notifications from the notification center. */
    removeAllNotifications(): void;
    /**
     * Creates the guide object from the current language and saves it in the store.
     *
     * @returns A promise that resolves when the guide has been created and stored
     */
    createGuide(): Promise<void>;
    /**
     * Resizes the map viewer height without destroying and recreating the MapViewer.
     *
     * Updates the stored viewer height so the footer bar split and the OpenLayers canvas recalculate to match,
     * through their existing effects. Useful when a host application resizes the container after mount.
     *
     * @param height - The new viewer height in pixels
     */
    resizeMapHeight(height: number): void;
}
//# sourceMappingURL=ui-controller.d.ts.map