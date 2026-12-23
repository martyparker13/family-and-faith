/* eslint-env jest */
// AsyncStorage has no native module in the jest environment — use the
// official in-memory mock so stores that persist can be imported in tests.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('expo-iap', () => ({
  useIAP: () => ({
    connected: false,
    products: [],
    fetchProducts: jest.fn(),
    requestPurchase: jest.fn(),
  }),
  finishTransaction: jest.fn(),
  ErrorCode: { UserCancelled: 'user-cancelled', PurchaseInProgress: 'purchase-in-progress' },
}));
