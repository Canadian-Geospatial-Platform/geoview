import { forwardRef, useMemo } from 'react';

import type { AlertProps, SxProps } from '@mui/material';
import { Alert as MaterialAlert, Snackbar as MaterialSnackbar } from '@mui/material';

import type { SnackbarType } from '@/core/utils/notifications';
import { logger } from '@/core/utils/logger';

/**
 * Properties for the Snackbar component
 */
interface SnackBarProps {
  snackBarId: string;
  message: string;
  open: boolean;
  type: SnackbarType;
  closeButtonText?: string;
  onClose?: (event?: React.SyntheticEvent | Event | null, reason?: string) => void;
}

/**
 * Material-UI Alert wrapper component with elevated styling.
 *
 * @param props - Alert properties from Material-UI AlertProps
 * @param ref - Forwarded ref to the underlying div element
 * @returns Alert component with filled variant and elevation
 */
const Alert = forwardRef<HTMLDivElement, AlertProps>((props, ref): JSX.Element => {
  return <MaterialAlert elevation={6} ref={ref} variant="filled" {...props} />;
});
Alert.displayName = 'Alert';

/**
 * Material-UI Snackbar component for displaying app/map notification messages.
 *
 * Combines Material-UI's Snackbar with Alert to provide animated feedback messages
 * with type-based styling (success, error, warning, info). Supports close callbacks.
 * Uses Material-UI's default Grow transition.
 *
 * @param props - Snackbar configuration (see SnackBarProps)
 * @returns Snackbar component with animated alert message
 *
 * @example
 * ```tsx
 * // Success notification
 * <Snackbar
 *   snackBarId="success-msg"
 *   message="Operation completed"
 *   open={isOpen}
 *   type="success"
 *   onClose={handleClose}
 * />
 * ```
 *
 * @see {@link https://mui.com/material-ui/react-snackbar/}
 */
function SnackbarUI(props: SnackBarProps): JSX.Element {
  logger.logTraceRenderDetailed('ui/snackbar/snackbar', props);

  // Get constant from props
  const { snackBarId, open, message, type, closeButtonText, onClose, ...rest } = props;

  // Hooks
  /**
   * Memoizes the static positioning styles for the snackbar.
   */
  const memoSnackbarStyles = useMemo<SxProps>(() => {
    logger.logTraceUseMemo('SNACKBAR - memoSnackbarStyles');
    return {
      position: 'absolute',
      bottom: '40px!important',
    };
  }, []);

  /**
   * Memoizes the static positioning and timeout properties for the snackbar.
   */
  const memoSnackbarProps = useMemo<{
    anchorOrigin: { vertical: 'bottom'; horizontal: 'center' };
    autoHideDuration: number;
  }>(() => {
    logger.logTraceUseMemo('SNACKBAR - memoSnackbarProps');
    return {
      anchorOrigin: { vertical: 'bottom' as const, horizontal: 'center' as const },
      autoHideDuration: 5000,
    };
  }, []);

  return (
    <MaterialSnackbar
      role="status"
      sx={memoSnackbarStyles}
      id={snackBarId}
      open={open}
      {...(onClose && { onClose })} // Only spreads { onClose: fn } when onClose exists
      {...memoSnackbarProps}
      {...rest}
    >
      <Alert
        {...(onClose && {
          onClose,
          ...(closeButtonText && { closeText: closeButtonText }),
        })}
        severity={type}
        sx={{ width: '100%' }}
      >
        {message}
      </Alert>
    </MaterialSnackbar>
  );
}

export const Snackbar = SnackbarUI;
