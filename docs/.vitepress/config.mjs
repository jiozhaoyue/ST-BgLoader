import { defineConfig } from 'vitepress';

export default defineConfig({
  base: '/ST-BgLoader/',
  cleanUrls: true,
  lastUpdated: true,
  rewrites(id) {
    if (id.endsWith('.en.md')) {
      return `en/${id.replace(/\.en\.md$/, '.md')}`;
    }
    return id;
  },
  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      title: 'ST-BgLoader',
      description: 'SillyTavern 高性能动态背景、天气与音频引擎扩展',
      themeConfig: {
        nav: [
          { text: '首页', link: '/' },
          { text: '更新日志', link: '/CHANGELOG' },
          { text: 'GitHub', link: 'https://github.com/jiozhaoyue/ST-BgLoader' },
        ],
        sidebar: [
          {
            text: '文档导航',
            items: [
              { text: '项目概览', link: '/' },
              { text: '更新日志', link: '/CHANGELOG' },
            ],
          },
        ],
        socialLinks: [{ icon: 'github', link: 'https://github.com/jiozhaoyue/ST-BgLoader' }],
        search: { provider: 'local' },
      },
    },
    en: {
      label: 'English',
      lang: 'en-US',
      link: '/en/',
      title: 'ST-BgLoader',
      description: 'High-performance dynamic background, weather & audio engine for SillyTavern',
      themeConfig: {
        nav: [
          { text: 'Home', link: '/en/' },
          { text: 'Changelog', link: '/en/CHANGELOG' },
          { text: 'GitHub', link: 'https://github.com/jiozhaoyue/ST-BgLoader' },
        ],
        sidebar: [
          {
            text: 'Documentation',
            items: [
              { text: 'Overview', link: '/en/' },
              { text: 'Changelog', link: '/en/CHANGELOG' },
            ],
          },
        ],
        socialLinks: [{ icon: 'github', link: 'https://github.com/jiozhaoyue/ST-BgLoader' }],
        search: { provider: 'local' },
      },
    },
  },
});
