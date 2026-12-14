import { createContext, useContext } from 'react';
import type { TextStyle } from 'react-native';
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans/800ExtraBold';

export const appFonts = {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
};

/** False while the font is missing, so text uses the system font. */
export const AppFontContext = createContext(false);

function family(weight: TextStyle['fontWeight']): keyof typeof appFonts {
  const value =
    weight === 'bold' ? 700 : weight === 'normal' ? 400 : Number(weight ?? 400);
  if (value >= 800) return 'PlusJakartaSans_800ExtraBold';
  if (value >= 700) return 'PlusJakartaSans_700Bold';
  if (value >= 600) return 'PlusJakartaSans_600SemiBold';
  if (value >= 500) return 'PlusJakartaSans_500Medium';
  return 'PlusJakartaSans_400Regular';
}

/** Each weight is its own font file, so a loaded font must not also carry
 * fontWeight: the platform would thicken it a second time. */
export function useFontStyle() {
  const loaded = useContext(AppFontContext);
  return (weight: TextStyle['fontWeight'] = '400'): TextStyle =>
    loaded
      ? { fontFamily: family(weight), fontWeight: undefined }
      : { fontWeight: weight };
}
