import type { ReactNode } from 'react';
import type { LayerListEntry } from './layer-list';
import type { TypeContainerBox } from '@/core/types/global-types';
/** Properties for the Layout component. */
interface LayoutProps {
    children?: ReactNode;
    layoutSwitch?: ReactNode;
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
declare const Layout: import("react").ForwardRefExoticComponent<LayoutProps & import("react").RefAttributes<LayoutExposedMethods>>;
export { Layout };
export type { LayoutExposedMethods };
//# sourceMappingURL=layout.d.ts.map