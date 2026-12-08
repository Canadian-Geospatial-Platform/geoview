import { useCallback, useLayoutEffect, useRef } from 'react';

import { useZoomButtonState } from '@/core/components/common/hooks/use-zoom-button-state';
import { useLayerController } from '@/core/controllers/use-controllers';
import { useStoreLayerBounds } from '@/core/stores/states/layer-state';
import { logger } from '@/core/utils/logger';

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
export function useLayerZoomButtonState(layerPath: string): TypeLayerZoomButtonState {
  const layerController = useLayerController();
  const bounds = useStoreLayerBounds(layerPath);

  // Keep re-fitting available when the layer extent changes without a map movement.
  const targetKey = `${layerPath}|${bounds?.join(',') ?? ''}`;
  const operationRef = useRef<number>(0);
  const { isZoomed, markZoomed } = useZoomButtonState(targetKey);

  /**
   * Zooms to the layer and records a completed arrival for the current target.
   *
   * @returns A promise that resolves after the zoom and successful-arrival recording
   * @throws {NoBoundsError} When the layer doesn't have bounds (propagated from `zoomToLayerExtent()`)
   * @throws {InvalidExtentError} When the extent is invalid (propagated from `zoomToLayerExtent()`)
   */
  const zoomToLayer = useCallback(async (): Promise<void> => {
    const operation = ++operationRef.current;
    const completed = await layerController.zoomToLayerExtent(layerPath, true);

    if (completed && operation === operationRef.current) {
      markZoomed(targetKey);
    }
  }, [layerController, layerPath, markZoomed, targetKey]);

  /**
   * Starts the layer zoom without returning its promise and logs any failure.
   */
  const zoomToLayerAndForget = useCallback((): void => {
    zoomToLayer().catch((error: unknown) => {
      logger.logPromiseFailed('in useLayerZoomButtonState.zoomToLayerAndForget', error);
    });
  }, [zoomToLayer]);

  /** Supersedes pending zooms when the target changes or its control unmounts. */
  useLayoutEffect(() => {
    logger.logTraceUseEffect('USE-LAYER-ZOOM-BUTTON-STATE - supersede layer zooms', targetKey);

    // Cleanup also invalidates a pending zoom when the layer or its bounds change before it settles.
    return (): void => {
      operationRef.current += 1;
    };
  }, [targetKey]);

  return { isZoomed, zoomToLayerAndForget };
}
