/** The availability and zoom action for a layer zoom button. */
type TypeLayerZoomButtonState = {
    /** Whether the map still shows this button's last successful layer zoom. */
    isZoomed: boolean;
    /** Zooms to the layer and logs failures internally. */
    zoomToLayerAndForget: () => void;
};
/**
 * Custom hook for "Zoom to layer" buttons: zooms to a layer and tracks whether that zoom is still the current map
 * view, so the button can be aria-disabled until the map view or the layer's bounds change.
 *
 * Builds on `useZoomButtonState`, which tracks state and exposes `markZoomed`. This hook also runs the zoom
 * (`zoomToLayerExtent`) and:
 * - keys the target by layer path and bounds, so a change to the layer's extent re-enables the button;
 * - records a zoom only if it completed and wasn't superseded by a newer zoom, a target change or an unmount (the
 *   Details panel does this inside `DetailsPanel`; here it is shared by the Legend and Layers panels).
 *
 * @param layerPath - The layer path identifying the zoom target
 * @returns The layer zoom state and action
 */
export declare function useLayerZoomButtonState(layerPath: string): TypeLayerZoomButtonState;
export {};
//# sourceMappingURL=use-layer-zoom-button-state.d.ts.map