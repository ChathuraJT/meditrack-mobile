import { Platform, Switch, type SwitchProps } from 'react-native';
import { useThemeColors } from '@/theme/tokens';

/** The platform switch in the app colours. */
export function AppSwitch(props: SwitchProps) {
  const colors = useThemeColors();
  // React Native Web colours the thumb of a switch that is on with this prop.
  const web = Platform.OS === 'web' && { activeThumbColor: colors.onButton };
  return (
    <Switch
      trackColor={{ false: colors.switchOff, true: colors.button }}
      thumbColor={colors.onButton}
      {...web}
      {...props}
      // Android lets the touch area grow around the switch.
      style={Platform.OS === 'android' && { height: 48 }}
    />
  );
}
