import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'StreamLearning',
    description: 'Turn X bookmarks into AI-summarized markdown files',
    version: '0.1.0',
    permissions: ['storage', 'downloads', 'activeTab', 'scripting', 'nativeMessaging'],
    host_permissions: [
      'https://x.com/*',
      'https://twitter.com/*',
      // AI API endpoints
      'https://generativelanguage.googleapis.com/*',
      'https://api.anthropic.com/*',
      'https://dashscope.aliyuncs.com/*',
      'https://api.moonshot.cn/*',
      'https://open.bigmodel.cn/*',
    ],
    icons: {
      '16': 'icon-16.png',
      '48': 'icon-48.png',
      '128': 'icon-128.png',
    },
    web_accessible_resources: [
      {
        resources: ['injected.js'],
        matches: ['https://x.com/*', 'https://twitter.com/*'],
      },
    ],
  },
});
