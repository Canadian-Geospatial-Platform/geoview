import { useCallback, useLayoutEffect, useRef } from 'react';

import { useZoomButtonState } from '@/core/components/common/hooks/use-zoom-button-state';
import { useLayerController } from '@/core/controllers/use-controllers';
import { logger } from '@/core/utils/logger';

/** The availability and zoom action for a layer zoom button. */
type TypeLayerZoomButtonState = {
  /** Whether the map still shows this button's last successful layer zoom. */
  isZoomed: boolean;
  /** Zooms to the layer and records arrival only if the operation completed and is still current. */
  zoomToLayer: () => Promise<void>;
};

/**
 * Tracks successful layer zooms without recording interrupted or superseded operations.
 *
 * @param layerPath - The layer path identifying the zoom target
 * @returns The layer zoom state and action
 */
export function useLayerZoomButtonState(layerPath: string): TypeLayerZoomButtonState {
  const layerController = useLayerController();

  const operationRef = useRef<number>(0);
  const { isZoomed, markZoomed } = useZoomButtonState(layerPath);

  /**
   * Zooms to the layer and records a completed arrival for the current target.
   *
   * @returns A promise that resolves after the zoom and successful-arrival recording
   * @throws {NoBoundsError} When the layer doesn't have bounds (propagated from `zoomToLayerExtent()`)
   * @throws {InvalidExtentError} When the extent is invalid (propagated from `zoomToLayerExtent()`)
   */
  const zoomToLayer = useCallback(async (): Promise<void> => {
    const operation = ++operationRef.current;
    let completed = false;

    await layerController.zoomToLayerExtent(layerPath, true, {
      callback: (complete): void => {
        completed = complete;
      },
    });

    if (completed && operation === operationRef.current) {
      markZoomed(layerPath);
    }
  }, [layerController, layerPath, markZoomed]);

  /** Supersedes pending zooms when the target changes or its control unmounts. */
  useLayoutEffect(() => {
    logger.logTraceUseEffect('USE-LAYER-ZOOM-BUTTON-STATE - supersede layer zooms', layerPath);

    // Cleanup also invalidates A -> B -> A navigation before an earlier zoom settles.
    return (): void => {
      operationRef.current += 1;
    };
  }, [layerPath]);

  return { isZoomed, zoomToLayer };
}
