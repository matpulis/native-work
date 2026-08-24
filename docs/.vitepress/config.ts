import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vitepress';
import tailwindcss from '@tailwindcss/vite';

const component = (text: string, slug: string) => ({ text, link: `/components/${slug}` });

export default defineConfig({
  title: '@nativework/core',
  description: 'Native-feeling Vue 3 components for the web.',
  lang: 'en-GB',
  cleanUrls: true,
  lastUpdated: true,
  // Pages is served from /native-work/; override with DOCS_BASE elsewhere.
  base: process.env.DOCS_BASE ?? '/',

  head: [
    ['meta', { name: 'theme-color', content: '#3b82f6' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:title', content: '@nativework/core' }],
    [
      'meta',
      { property: 'og:description', content: 'Native-feeling Vue 3 components for the web.' },
    ],
  ],

  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        // Docs consume the library from source, so examples stay in step with it.
        '@nativework/core': fileURLToPath(
          new URL('../../packages/core/src/index.ts', import.meta.url),
        ),
      },
    },
  },

  themeConfig: {
    logo: '/media/mark.svg',

    nav: [
      { text: 'Guide', link: '/guide/getting-started', activeMatch: '/guide/' },
      { text: 'Components', link: '/components/', activeMatch: '/components/' },
      { text: 'Composables', link: '/composables/use-form', activeMatch: '/composables/' },
      {
        text: 'Playground',
        link: 'https://matpulis.github.io/native-work/playground/',
      },
      {
        text: 'npm',
        link: 'https://www.npmjs.com/package/@nativework/core',
      },
    ],

    sidebar: {
      '/guide/': [
        {
          text: 'Guide',
          items: [
            { text: 'Getting started', link: '/guide/getting-started' },
            { text: 'Using with Capacitor', link: '/guide/capacitor' },
            { text: 'Styling', link: '/guide/styling' },
            { text: 'Configuration', link: '/guide/configuration' },
            { text: 'Forms & validation', link: '/guide/forms' },
            { text: 'Dialogs', link: '/guide/dialogs' },
            { text: 'Overlays & portals', link: '/guide/portals' },
            { text: 'Gestures', link: '/guide/gestures' },
            { text: 'TypeScript', link: '/guide/typescript' },
          ],
        },
      ],

      '/components/': [
        {
          text: 'Overview',
          items: [{ text: 'All components', link: '/components/' }],
        },
        {
          text: 'Basics',
          items: [component('Button', 'button'), component('Text & Heading', 'text')],
        },
        {
          text: 'Overlays',
          items: [
            component('Dialog', 'dialog'),
            component('DialogConfirm', 'dialog-confirm'),
            component('DialogPrompt', 'dialog-prompt'),
            component('ActionSheet', 'action-sheet'),
            component('Drawer', 'drawer'),
          ],
        },
        {
          text: 'Gestures & motion',
          items: [
            component('Reorder', 'reorder'),
            component('PullToRefresh', 'pull-to-refresh'),
            component('RouterTransition', 'router-transition'),
          ],
        },
        {
          text: 'Forms',
          items: [
            component('Form', 'form'),
            component('TextField', 'text-field'),
            component('TextArea', 'text-area'),
            component('ToggleSwitch', 'toggle-switch'),
            component('RadioGroup', 'radio-group'),
            component('Slider', 'slider'),
            component('PinInput', 'pin-input'),
            component('FieldShell', 'field-shell'),
          ],
        },
        {
          text: 'Date & time',
          items: [
            component('DatePicker', 'date-picker'),
            component('TimePicker', 'time-picker'),
            component('DateTimePicker', 'date-time-picker'),
            component('Calendar', 'calendar'),
            component('TimeWheel', 'time-wheel'),
          ],
        },
      ],

      '/composables/': [
        {
          text: 'Composables',
          items: [
            { text: 'useForm', link: '/composables/use-form' },
            { text: 'useField', link: '/composables/use-field' },
            { text: 'useDialog', link: '/composables/use-dialog' },
            { text: 'Config providers', link: '/composables/config-providers' },
            { text: 'usePortalTarget', link: '/composables/use-portal-target' },
            { text: 'useNavigation', link: '/composables/use-navigation' },
            { text: 'Date helpers', link: '/composables/date-helpers' },
          ],
        },
      ],
    },

    socialLinks: [{ icon: 'github', link: 'https://github.com/matpulis/native-work' }],

    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2026 Matthew Pulis',
    },

    search: { provider: 'local' },

    editLink: {
      pattern: 'https://github.com/matpulis/native-work/edit/main/docs/:path',
      text: 'Edit this page on GitHub',
    },
  },
});
