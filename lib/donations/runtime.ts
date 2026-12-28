import Constants from 'expo-constants';
import { Platform } from 'react-native';

/** Native production/dev client (not Expo Go or web) — required for Stripe Payment Sheet. */
export function isNativeIapRuntime(): boolean {
  if (Platform.OS === 'web') return false;
  if (Constants.appOwnership === 'expo') return false;
  return true;
}