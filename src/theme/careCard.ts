import { colors as lightColors, useThemeColors } from './tokens';

/** Card accents by tone, taken from the care-area colours. */
export type CardTone = 'blue' | 'amber' | 'mint' | 'purple';
export function useCareCardColors() {
  const colors = useThemeColors();
  return {
    surface: colors.surface,
    border: colors.divider,
    heading: colors.text,
    supporting: colors.secondary,
    subtle: colors.background,
    accents: {
      blue: colors.care.medications.solid,
      amber: colors.care.exposure.solid,
      mint: colors.care.recovery.solid,
      purple: colors.care.doctor.solid,
    },
  };
}

export const careCardAccents = {
  mint: lightColors.care.recovery.solid,
  purple: lightColors.care.doctor.solid,
};
