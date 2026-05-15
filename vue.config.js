const { defineConfig } = require('@vue/cli-service')

// GitHub Pages: https://dong147258369.github.io/ai-/
const publicPath =
  process.env.VUE_APP_PUBLIC_PATH ||
  (process.env.NODE_ENV === 'production' ? '/ai-/' : '/')

module.exports = defineConfig({
  transpileDependencies: true,
  lintOnSave: false,
  publicPath,
})
