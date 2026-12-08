import type { Theme, SxStyles } from 'geoview-core/ui/style/types';

/**
 * Returns the sx style classes for the AOI panel components.
 *
 * @param theme - The MUI theme object
 * @returns The sx style classes
 */
export const getSxClasses = (theme: Theme): SxStyles => ({
  aoiCard: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflowY: 'auto',
    padding: theme.spacing(2),
    gap: theme.spacing(2),
  },
  aoiCardButton: {
    overflow: 'hidden',
    flexShrink: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch',
    font: 'inherit',
    color: 'inherit',
    borderRadius: theme.shape.borderRadiusMd,
    backgroundColor: theme.palette.background.paper,
    border: `2px solid ${theme.palette.divider}`,
    transition: theme.transitions.create('all', {
      duration: theme.transitions.duration.standard,
      easing: theme.transitions.easing.easeInOut,
    }),
    '&:hover': {
      border: `2px solid ${theme.palette.primary.main}`,
    },
    '& .aoiCardMedia': {
      display: 'block',
      height: 190,
      position: 'relative',
      '& .aoiCardThumbnail': {
        position: 'absolute',
        height: '100%',
        width: '100%',
        overflow: 'hidden',
        display: 'flex',
        objectFit: 'cover',
        top: 0,
        left: 0,
      },
    },
    '& .aoiCardTitle': {
      display: 'flex',
      alignItems: 'center',
      backgroundColor: theme.palette.inverseContent?.surface ?? theme.palette.grey[900],
      color: theme.palette.inverseContent?.text ?? theme.palette.common.white,
      fontSize: theme.typography.body2.fontSize,
      fontWeight: theme.typography.fontWeightRegular,
      padding: theme.spacing(0, 1.5),
      height: 60,
      width: '100%',
    },
  },
});
