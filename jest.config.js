module.exports = {
  preset: "jest-expo",
  transformIgnorePatterns: [
    "node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/|uuid|react-native-.*|@unimodules/|unimodules|sentry-expo|native-base))",
  ],
  moduleNameMapper: {
    // The real module needs a native binary; tests use an in-memory stand-in.
    "^@react-native-async-storage/async-storage$": "<rootDir>/src/services/__mocks__/async-storage.ts",
  },
};
