import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const manifest = JSON.parse(readFileSync('package.json', 'utf8'));
const [theme] = manifest.bb.themes;

test('the Flexoki entry points stay in the published package', () => {
  assert.equal(theme.id, 'flexoki');
  assert.equal(theme.css, './themes/flexoki.css');
  assert.deepEqual(theme.codeTheme, {
    light: './themes/flexoki-light.json',
    dark: './themes/flexoki-dark.json',
  });
  for (const path of [manifest.bb.server, manifest.bb.branding.icon, theme.css, ...Object.values(theme.codeTheme)]) {
    assert.ok(manifest.files.some(entry => path === './' + entry ||
      (entry.endsWith('/') && path.startsWith('./' + entry))), path);
    assert.ok(readFileSync(path).length, path);
  }
});
