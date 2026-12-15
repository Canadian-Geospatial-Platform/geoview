import { styled } from '@mui/material/styles';
import Lightbox from 'yet-another-react-lightbox';

import { GEOVIEW_SHAPE, geoViewColors as defaultGeoViewColors } from '@/ui/style/default';
import { getFocusIndicatorStyles } from '@/ui/style/themeOptionsGenerator';

/** Themed lightbox component. */
export const ThemedLightbox = styled(Lightbox)(({ theme }) => ({
  // Triple class beats YARL's 0-3-0 button rules (:focus:not(:focus-visible), :focus-visible:hover) regardless of stylesheet order.
  '&&&': {
    '& .yarl__toolbar': {
      gap: theme.spacing(1.5),
    },
    '& .yarl__button': {
      borderRadius: GEOVIEW_SHAPE.borderRadiusFull,
      width: 44,
      height: 44,
      padding: theme.spacing(0),
      backgroundColor: theme.palette.surface?.high ?? theme.palette.background.default,
      color: theme.palette.text.primary,
      '&:focus-visible': {
        backgroundColor: theme.palette.primary.main,
        color: theme.palette.primary.contrastText,
        ...getFocusIndicatorStyles(theme.palette.geoViewColor ?? defaultGeoViewColors),
      },
      '&:disabled': {
        opacity: 0.25,
      },
      '& > svg': {
        width: 24,
        height: 24,
      },
    },
    '& .yarl__navigation_prev > svg, & .yarl__navigation_next > svg': {
      width: 36,
      height: 36,
    },
    '& .yarl__navigation_prev': {
      left: 8,
    },
    '& .yarl__navigation_next': {
      right: 8,
    },
  },
}));
