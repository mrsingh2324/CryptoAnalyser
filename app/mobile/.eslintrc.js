module.exports = {
  root: true,
  extends: ['@react-native-community', 'prettier'],
  parserOptions: {
    ecmaVersion: 2021,
    sourceType: 'module'
  },
  env: {
    es6: true
  },
  rules: {
    'prettier/prettier': 'off'
  }
};
