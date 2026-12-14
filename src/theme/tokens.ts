import { useColorScheme } from '@/theme/ThemeProvider';

/** One fixed colour per care area. `solid` is for icons, rings and charts,
 * `tint` for tracks and icon circles, `text` for words on the tint. */
export type CareArea =
  'medications' | 'recovery' | 'vitals' | 'exposure' | 'doctor';
type CareColors = Record<
  CareArea,
  { solid: string; tint: string; text: string }
>;

const lightCare: CareColors = {
  medications: { solid: '#3D63DD', tint: '#E6ECFC', text: '#2C4BB4' },
  recovery: { solid: '#1E9C80', tint: '#DFF4EE', text: '#0B6B55' },
  vitals: { solid: '#E0466A', tint: '#FCE6EB', text: '#9F1239' },
  exposure: { solid: '#C26A12', tint: '#FCEEDD', text: '#8A4A0B' },
  doctor: { solid: '#8A5CC2', tint: '#F0E8FA', text: '#6B3FA3' },
};

const darkCare: CareColors = {
  medications: { solid: '#8FA8F5', tint: '#1B2A5C', text: '#C3D0FB' },
  recovery: { solid: '#4FD1B0', tint: '#0F3A31', text: '#8DE4C5' },
  vitals: { solid: '#FF7A96', tint: '#3D1824', text: '#FFB5C3' },
  exposure: { solid: '#F2A65A', tint: '#3D2A14', text: '#F8C38A' },
  doctor: { solid: '#C3A2EE', tint: '#2C1F45', text: '#D9C4F7' },
};

export const colors = {
  primary: '#145DA0',
  accent: '#00A6AD',
  background: '#F3F8FC',
  surface: '#FFFFFF',
  text: '#10234B',
  secondary: '#536884',
  border: '#DCE7F2',
  divider: '#E3EBF3',
  success: '#00AA8B',
  warning: '#F59E0B',
  error: '#B42318',
  button: '#145DA0',
  onButton: '#FFFFFF',
  subtle: '#E8EFF6',
  selected: '#DCEAF8',
  // Selected chips use the strongest contrast on the page.
  chip: '#10234B',
  onChip: '#FFFFFF',
  switchOff: '#8CA0B6',
  warningSurface: '#FFF7DE',
  warningText: '#8A5A00',
  successSurface: '#DDF7EE',
  successText: '#087A5B',
  successButton: '#087A5B',
  errorSurface: '#FDE4E1',
  errorText: '#9F1239',
  // Primary to teal, with the teal deep enough for white text.
  heroStart: '#145DA0',
  heroEnd: '#007C86',
  onHero: '#FFFFFF',
  heroTrack: 'rgba(255, 255, 255, 0.24)',
  heroWell: 'rgba(6, 20, 35, 0.2)',
  overlay: 'rgba(6, 20, 35, 0.55)',
  mapLand: '#E9F1F7',
  mapWater: '#CFE3F3',
  mapRoad: '#FFFFFF',
  cardShadow:
    '0 1px 2px rgba(16, 35, 75, 0.04), 0 4px 16px rgba(16, 35, 75, 0.05)',
  care: lightCare,
};

export type ThemeColors = typeof colors;

export const darkColors: ThemeColors = {
  primary: '#7CC8FA',
  accent: '#2DD4BF',
  background: '#061423',
  surface: '#0F2238',
  text: '#F2F6FB',
  secondary: '#A9BBD0',
  border: '#1F3A57',
  divider: '#1F3A57',
  success: '#34D399',
  warning: '#FBBF24',
  error: '#FF9A8F',
  button: '#1669A8',
  onButton: '#FFFFFF',
  subtle: '#1A3350',
  selected: '#173E62',
  chip: '#F2F6FB',
  onChip: '#061423',
  switchOff: '#5F7A97',
  warningSurface: '#3A2D10',
  warningText: '#FDE68A',
  successSurface: '#0F3A31',
  successText: '#8DE4C5',
  successButton: '#12634F',
  errorSurface: '#3D1824',
  errorText: '#FFB5C3',
  heroStart: '#1669A8',
  heroEnd: '#077882',
  onHero: '#FFFFFF',
  heroTrack: 'rgba(255, 255, 255, 0.22)',
  heroWell: 'rgba(6, 20, 35, 0.24)',
  overlay: 'rgba(0, 0, 0, 0.65)',
  mapLand: '#16304B',
  mapWater: '#0B3A5C',
  mapRoad: '#2A4A6B',
  // Dark cards float by colour alone.
  cardShadow: '0 0 0 rgba(0, 0, 0, 0)',
  care: darkCare,
};

export function useThemeColors() {
  const isDark = useColorScheme() === 'dark';
  return isDark ? darkColors : colors;
}

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
/** Screen edge 24, card gap 12, card padding 20. */
export const layout = { edge: 24, cardGap: 12, cardPadding: 20, maxWidth: 680 };
export const radius = { sm: 10, tile: 16, md: 18, list: 24, lg: 26, pill: 999 };
export const typography = {
  display: { fontSize: 56, lineHeight: 60, fontWeight: '800' as const },
  title: { fontSize: 34, lineHeight: 40, fontWeight: '800' as const },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '700' as const },
  value: { fontSize: 26, lineHeight: 30, fontWeight: '700' as const },
  cardTitle: { fontSize: 16, lineHeight: 22, fontWeight: '600' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' as const },
};
