module.exports = {
  root: true,
  extends: ["universe/native", "universe/shared/typescript-analysis"],
  ignorePatterns: ["node_modules/", "dist/", ".expo/"],
  rules: {
    "@typescript-eslint/no-explicit-any": "off"
  }
};
