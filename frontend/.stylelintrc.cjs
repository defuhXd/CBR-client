module.exports = {
  extends: [
    'stylelint-config-standard-scss',
    'stylelint-config-recommended-vue',
    'stylelint-prettier/recommended'
  ],
  rules: {
    'no-descending-specificity': null
  }
};
