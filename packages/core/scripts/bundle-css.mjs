import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

/*
 * One stylesheet for consumers. Tailwind utilities first, then the components'
 * own scoped styles, which win on specificity through their [data-v-*] attribute.
 */
const inputs = ['dist/tailwind.css', 'dist/core.css'];
const parts = inputs.filter(existsSync).map((file) => readFileSync(file, 'utf8').trim());

writeFileSync('dist/style.css', `${parts.join('\n')}\n`);
inputs.filter(existsSync).forEach((file) => rmSync(file, { force: true }));

console.log(`dist/style.css written from ${parts.length} source(s)`);
