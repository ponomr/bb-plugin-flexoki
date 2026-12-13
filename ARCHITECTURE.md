# Flexoki

```mermaid
flowchart LR
  BB --> Manifest[package.json]
  Manifest --> Server[server.ts]
  Manifest --> UI[flexoki.css]
  Manifest --> Light[flexoki-light.json]
  Manifest --> Dark[flexoki-dark.json]
  Manifest --> Icon[flexoki.svg]
  Tests --> Manifest
  Tests --> UI
  Tests --> Light
  Tests --> Dark
```

## Ownership

| Module | Responsibility and dependencies |
|---|---|
| package.json | Theme identity, BB entry points, files and build commands |
| server.ts | Required server factory with no imports or side effects |
| themes/flexoki.css | Typography, palettes, composer and component selectors using BB markup and custom properties |
| themes/flexoki-light.json | Light editor, syntax and terminal mappings consumed by BB |
| themes/flexoki-dark.json | Dark mappings in the same standalone format |
| assets and screenshots | Branding and marketplace previews |
| tsconfig.json and package-lock.json | Server type checking and pinned development dependencies |
| tests/theme.test.mjs | Reads the manifest and its assets with Node fs, assert and test |

## Priorities

Non-merge touches through ced199c come from `git log --no-merges --format= --name-only`.
The manifest, lock and CSS changed six times each. Both code themes changed once.
Tie breaks favor shipping the right files, then keeping modes aligned.

1. No check that the package includes the paths BB loads.
2. No check for independent composer and accent overrides in both palettes.
3. Duplicated syntax scopes can drift in order or styling between themes.
4. Light JSON spans 547 lines including 47 single-property settings blocks.
5. Dark JSON has the same layout problem.

Both files must stand alone. Sharing a generator would add a build step. Keep
the data independent and compare it directly. No layer bypass or removable
one-caller abstraction was found. BB requires the empty server entry point.

## Evidence

After npm ci, run `node --test`, `npm run typecheck` and `npm run build` per step.
All five tests passed against ced199c. Count tracked text lines including the
lockfile, excluding binary PNGs. The factory has no imports, CSS has no imports
and JSON assets have no outgoing dependencies. The test imports only Node modules.

| Step | Tests | Largest text | Above 500 | Cycles |
|---|---:|---:|---:|---:|
| ced199c | 0 | 547 | 2 | 0 |
| Check that all theme entry points ship | 1 | 547 | 2 | 0 |
| Pin composer and accent roles in both modes | 2 | 547 | 2 | 0 |
| Check syntax rule parity across palettes | 3 | 547 | 2 | 0 |
| Keep light theme settings under the line limit | 4 | 547 | 1 | 0 |
| Keep dark theme settings under the line limit | 5 | 453 | 0 | 0 |

## Review against ced199c

Both JSON files compare equal as ordered key-value pairs including all nested
objects. Only whitespace changed. CSS, manifest and server are untouched.
The npm pack dry run included all three theme files, the icon and the server.
No release is needed. The baseline install reported one critical audit finding.
The build warned about SDK 0.6.79 versus host 0.6.255. No dependency changed.
