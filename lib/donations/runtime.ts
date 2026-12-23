import Constants from 'expo-constants';
import { Platform } from 'react-native';

/** IAP native module is unavailable in Expo Go, web, and most test environments. */
export function isNativeIapRuntime(): boolean {
  if (Platform.OS === 'web') return false;
  if (Constants.appOwnership === 'expo') return false;
  return true;
}