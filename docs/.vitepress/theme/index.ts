import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import * as nativework from '@nativework/core';
import Demo from './components/Demo.vue';
import ApiTable from './components/ApiTable.vue';
import './custom.css';

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('Demo', Demo);
    app.component('ApiTable', ApiTable);

    // Every component is available in markdown without importing it per page.
    for (const [name, exported] of Object.entries(nativework)) {
      if (/^[A-Z]/.test(name) && typeof exported === 'object' && exported !== null) {
        app.component(name, exported as never);
      }
    }
  },
} satisfies Theme;
