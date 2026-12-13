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

const css = readFileSync(theme.css, 'utf8');
const palettes = {};
for (const mode of ['light', 'dark']) {
  const blocks = [...css.matchAll(new RegExp('\\.' + mode + '\\s*\\{([^}]+)\\}', 'g'))];
  palettes[mode] = Object.fromEntries(blocks.flatMap(([, body]) =>
    [...body.matchAll(/--([\w-]+):\s*(#[\da-f]+);/gi)].map(([, key, value]) => [key, value])));
}

test('each mode keeps its primary accent and composer contrast', () => {
  const { light, dark } = palettes;
  assert.deepEqual([light.primary, light['composer-surface'], light['composer-outline']],
    ['#24837B', '#FFFCF0', '#CECDC3']);
  assert.deepEqual([dark.primary, dark['composer-surface'], dark['composer-outline']],
    ['#3AA99F', '#282726', '#403E3C']);
});

const light = JSON.parse(readFileSync(theme.codeTheme.light, 'utf8'));
const dark = JSON.parse(readFileSync(theme.codeTheme.dark, 'utf8'));

test('both code themes cover the same keys and ordered syntax rules', () => {
  assert.equal(Object.keys(light.colors).length, 153);
  assert.deepEqual(Object.keys(light.colors).sort(), Object.keys(dark.colors).sort());
  assert.equal(light.tokenColors.length, 48);
  const rules = entry => entry.tokenColors.map(({ name, scope, settings }) =>
    [name, scope, settings.fontStyle]);
  assert.deepEqual(rules(light), rules(dark));
});

test('light editor and terminal match the UI canvas and ink', () => {
  assert.equal(light.type, 'light');
  for (const area of ['editor', 'terminal']) {
    assert.equal(light.colors[area + '.background'], palettes.light.canvas);
    assert.equal(light.colors[area + '.foreground'], palettes.light.ink);
  }
});

test('dark editor and terminal match the UI canvas and ink', () => {
  assert.equal(dark.type, 'dark');
  for (const area of ['editor', 'terminal']) {
    assert.equal(dark.colors[area + '.background'], palettes.dark.canvas);
    assert.equal(dark.colors[area + '.foreground'], palettes.dark.ink);
  }
});
