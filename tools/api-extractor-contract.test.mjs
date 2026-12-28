import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import test from 'node:test';
import {
  apiReports,
  assertApiReportsMatch,
  checkApiReport,
  updateApiReports,
} from './check-api-report.mjs';

const workspaceRoot = resolve(import.meta.dirname, '..');

async function readWorkspaceFile(path) {
  return readFile(resolve(workspaceRoot, path), 'utf8');
}

test('tracks the built primary declaration surface without rewriting package declarations', async () => {
  const config = JSON.parse(await readWorkspaceFile('tools/api-extractor.json'));

  assert.equal(
    config.mainEntryPointFilePath,
    '<projectFolder>/../../dist/components/types/pranxy-zordon-ui.d.ts',
  );
  assert.equal(config.projectFolder, '../projects/components');
  assert.equal(config.compiler.tsconfigFilePath, '<projectFolder>/tsconfig.lib.prod.json');
  assert.equal(config.apiReport.reportFolder, '<projectFolder>/../../etc/api');
  assert.equal(config.apiReport.reportTempFolder, '<projectFolder>/../../temp/api-extractor');
  assert.deepEqual(config.apiReport.reportVariants, ['complete']);
  assert.equal(config.docModel.enabled, false);
  assert.equal(config.dtsRollup.enabled, false);
  assert.equal(config.tsdocMetadata.enabled, false);
});

test('tracks the built Button secondary declaration surface with its own report', async () => {
  const config = JSON.parse(await readWorkspaceFile('tools/api-extractor-button.json'));
  const report = await readWorkspaceFile('etc/api/zordon-ui-button.api.md');

  assert.equal(
    config.mainEntryPointFilePath,
    '<projectFolder>/../../dist/components/types/pranxy-zordon-ui-button.d.ts',
  );
  assert.equal(config.projectFolder, '../projects/components');
  assert.equal(
    config.compiler.tsconfigFilePath,
    '<projectFolder>/tsconfig.api-extractor-button.json',
  );
  assert.equal(config.apiReport.reportFileName, 'zordon-ui-button');
  assert.match(report, /export class ZdButton/);
  assert.match(report, /export function withButtonDefaults/);
});

test('tracks the built Aura secondary declaration surface with its own report', async () => {
  const config = JSON.parse(await readWorkspaceFile('tools/api-extractor-aura.json'));
  const report = await readWorkspaceFile('etc/api/zordon-ui-aura.api.md');

  assert.equal(
    config.mainEntryPointFilePath,
    '<projectFolder>/../../dist/components/types/pranxy-zordon-ui-aura.d.ts',
  );
  assert.equal(config.projectFolder, '../projects/components');
  assert.equal(
    config.compiler.tsconfigFilePath,
    '<projectFolder>/tsconfig.api-extractor-aura.json',
  );
  assert.equal(config.apiReport.reportFileName, 'zordon-ui-aura');
  assert.match(report, /export class ZdAura/);
  assert.match(report, /export type ZdAuraSize/);
  assert.match(report, /export type ZdAuraVariant/);
  assert.doesNotMatch(report, /resolveAura/);
});

test('tracks the built Badge secondary declaration surface with its own report', async () => {
  const config = JSON.parse(await readWorkspaceFile('tools/api-extractor-badge.json'));
  const report = await readWorkspaceFile('etc/api/zordon-ui-badge.api.md');

  assert.equal(
    config.mainEntryPointFilePath,
    '<projectFolder>/../../dist/components/types/pranxy-zordon-ui-badge.d.ts',
  );
  assert.equal(config.projectFolder, '../projects/components');
  assert.equal(
    config.compiler.tsconfigFilePath,
    '<projectFolder>/tsconfig.api-extractor-badge.json',
  );
  assert.equal(config.apiReport.reportFileName, 'zordon-ui-badge');
  assert.match(report, /export class ZdBadge/);
  assert.match(report, /export type ZdBadgeColor/);
  assert.match(report, /export type ZdBadgeSize/);
  assert.match(report, /export type ZdBadgeVariant/);
  assert.doesNotMatch(report, /resolveBadge/);
});

test('declares the Aura reduced-motion stylesheet as a side-effectful package export', async () => {
  const manifest = JSON.parse(await readWorkspaceFile('projects/components/package.json'));
  const stylesheet = await readWorkspaceFile('projects/components/aura/src/aura-motion.css');

  assert.equal(manifest.exports['./aura/aura-motion.css'], './aura/aura-motion.css');
  assert.deepEqual(manifest.sideEffects, ['./aura/aura-motion.css', './swap/swap.css']);
  assert.match(stylesheet, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(stylesheet, /\[data-zd-aura\]::before/);
  assert.match(stylesheet, /animation: none !important/);
});

test('packages the required Swap stylesheet and native declaration surface', async () => {
  const manifest = JSON.parse(await readWorkspaceFile('dist/components/package.json'));
  assert.equal(manifest.exports['./swap/swap.css'], './swap/swap.css');
  assert.ok(manifest.sideEffects.includes('./swap/swap.css'));
  assert.ok(manifest.exports['./swap']);
  const stylesheet = await readWorkspaceFile('dist/components/swap/swap.css');
  assert.match(stylesheet, /prefers-reduced-motion: reduce/);
  assert.match(stylesheet, /forced-colors: active/);
  const report = await readWorkspaceFile('etc/api/zordon-ui-swap.api.md');
  assert.match(report, /export class ZdSwapInput/);
  assert.match(report, /readonly swapActiveChange/);
  assert.doesNotMatch(report, /@angular\/(?:aria|cdk)/);
});

test('tracks the built Avatar secondary declaration surface with its own report', async () => {
  const config = JSON.parse(await readWorkspaceFile('tools/api-extractor-avatar.json'));
  const report = await readWorkspaceFile('etc/api/zordon-ui-avatar.api.md');

  assert.equal(
    config.mainEntryPointFilePath,
    '<projectFolder>/../../dist/components/types/pranxy-zordon-ui-avatar.d.ts',
  );
  assert.equal(config.projectFolder, '../projects/components');
  assert.equal(
    config.compiler.tsconfigFilePath,
    '<projectFolder>/tsconfig.api-extractor-avatar.json',
  );
  assert.equal(config.apiReport.reportFileName, 'zordon-ui-avatar');
  assert.match(report, /export class ZdAvatar/);
  assert.match(report, /export class ZdAvatarGroup/);
  assert.match(report, /export type ZdAvatarPresence/);
  assert.doesNotMatch(report, /resolveAvatarPresence/);
});

test('tracks the built Link secondary declaration surface with its own report', async () => {
  const config = JSON.parse(await readWorkspaceFile('tools/api-extractor-link.json'));
  const report = await readWorkspaceFile('etc/api/zordon-ui-link.api.md');

  assert.equal(
    config.mainEntryPointFilePath,
    '<projectFolder>/../../dist/components/types/pranxy-zordon-ui-link.d.ts',
  );
  assert.equal(config.projectFolder, '../projects/components');
  assert.equal(
    config.compiler.tsconfigFilePath,
    '<projectFolder>/tsconfig.api-extractor-link.json',
  );
  assert.equal(config.apiReport.reportFileName, 'zordon-ui-link');
  assert.match(report, /export class ZdLink/);
  assert.match(report, /export function withLinkDefaults/);
});

test('tracks the built Divider secondary declaration surface with its own report', async () => {
  const config = JSON.parse(await readWorkspaceFile('tools/api-extractor-divider.json'));
  const report = await readWorkspaceFile('etc/api/zordon-ui-divider.api.md');

  assert.equal(
    config.mainEntryPointFilePath,
    '<projectFolder>/../../dist/components/types/pranxy-zordon-ui-divider.d.ts',
  );
  assert.equal(config.projectFolder, '../projects/components');
  assert.equal(
    config.compiler.tsconfigFilePath,
    '<projectFolder>/tsconfig.api-extractor-divider.json',
  );
  assert.equal(config.apiReport.reportFileName, 'zordon-ui-divider');
  assert.match(report, /export class ZdDivider/);
  assert.match(report, /export function withDividerDefaults/);
});

test('tracks the built Fieldset secondary declaration surface with its own report', async () => {
  const config = JSON.parse(await readWorkspaceFile('tools/api-extractor-fieldset.json'));
  const report = await readWorkspaceFile('etc/api/zordon-ui-fieldset.api.md');
  assert.equal(
    config.mainEntryPointFilePath,
    '<projectFolder>/../../dist/components/types/pranxy-zordon-ui-fieldset.d.ts',
  );
  assert.equal(
    config.compiler.tsconfigFilePath,
    '<projectFolder>/tsconfig.api-extractor-fieldset.json',
  );
  assert.match(report, /export class ZdFieldset/);
  assert.match(report, /export class ZdFieldsetLegend/);
  assert.match(report, /export class ZdFieldsetLabel/);
});

test('tracks the built Label secondary declaration surface with its own report', async () => {
  const config = JSON.parse(await readWorkspaceFile('tools/api-extractor-label.json'));
  const report = await readWorkspaceFile('etc/api/zordon-ui-label.api.md');

  assert.equal(
    config.mainEntryPointFilePath,
    '<projectFolder>/../../dist/components/types/pranxy-zordon-ui-label.d.ts',
  );
  assert.equal(config.projectFolder, '../projects/components');
  assert.equal(
    config.compiler.tsconfigFilePath,
    '<projectFolder>/tsconfig.api-extractor-label.json',
  );
  assert.equal(config.apiReport.reportFileName, 'zordon-ui-label');
  assert.match(report, /export class ZdLabel/);
  assert.match(report, /export class ZdFloatingLabel/);
});

test('commits the generated primary API report and exposes check/update scripts', async () => {
  const [report, manifest, workflow] = await Promise.all([
    readWorkspaceFile('etc/api/zordon-ui.api.md'),
    readWorkspaceFile('package.json'),
    readWorkspaceFile('.github/workflows/ci.yml'),
  ]);
  const scripts = JSON.parse(manifest).scripts;

  assert.match(report, /API Report File for "zordon-ui"/);
  assert.match(report, /export function provideZordonUi/);
  assert.match(report, /export class ZdTheme/);
  assert.equal(scripts['check:api'], 'node tools/check-api-report.mjs check');
  assert.equal(scripts['update:api'], 'node tools/check-api-report.mjs update');
  assert.deepEqual(
    apiReports.map(report => report.configPath.split(/[/\\]/).at(-1)).sort(),
    [
      'api-extractor-loading.json',
      'api-extractor-progress.json',
      'api-extractor-radial-progress.json',
      'api-extractor-skeleton.json',
      'api-extractor-toast.json',
      'api-extractor-accordion.json',
      'api-extractor-breadcrumbs.json',
      'api-extractor-dock.json',
      'api-extractor-megamenu.json',
      'api-extractor-drawer.json',
      'api-extractor-tabs.json',
      'api-extractor-steps.json',
      'api-extractor-pagination.json',
      'api-extractor-navbar.json',
      'api-extractor-menu.json',
      'api-extractor-alert.json',
      'api-extractor-calendar.json',
      'api-extractor-modal.json',
      'api-extractor-theme-controller.json',
      'api-extractor-fab.json',
      'api-extractor-tooltip.json',
      'api-extractor-swap.json',
      'api-extractor-dropdown.json',
      'api-extractor-internal-overlay.json',
      'api-extractor-aura.json',
      'api-extractor-avatar.json',
      'api-extractor-badge.json',
      'api-extractor-card.json',
      'api-extractor-carousel.json',
      'api-extractor-collapse.json',
      'api-extractor-chat-bubble.json',
      'api-extractor-kbd.json',
      'api-extractor.json',
      'api-extractor-button.json',
      'api-extractor-divider.json',
      'api-extractor-fieldset.json',
      'api-extractor-label.json',
      'api-extractor-link.json',
      'api-extractor-stat.json',
      'api-extractor-status.json',
      'api-extractor-countdown.json',
      'api-extractor-diff.json',
      'api-extractor-hover-3d.json',
      'api-extractor-hover-gallery.json',
      'api-extractor-list.json',
      'api-extractor-table.json',
      'api-extractor-data-table.json',
      'api-extractor-text-rotate.json',
      'api-extractor-timeline.json',
      'api-extractor-stack.json',
      'api-extractor-footer.json',
      'api-extractor-hero.json',
      'api-extractor-indicator.json',
      'api-extractor-join.json',
      'api-extractor-mask.json',
      'api-extractor-browser-mockup.json',
      'api-extractor-code-mockup.json',
      'api-extractor-checkbox.json',
      'api-extractor-file-input.json',
      'api-extractor-filter.json',
      'api-extractor-radio.json',
      'api-extractor-range.json',
      'api-extractor-rating.json',
      'api-extractor-select.json',
      'api-extractor-text-input.json',
      'api-extractor-textarea.json',
      'api-extractor-toggle.json',
      'api-extractor-validator.json',
      'api-extractor-otp.json',
    ].sort(),
  );
  assert.match(scripts['test:api'], /build:lib.*check:api/);
  assert.match(workflow, /name: Check public API report\s+run: npm run check:api/);
});

test('rejects API report drift even when API Extractor reports it as a warning', () => {
  assert.doesNotThrow(() => assertApiReportsMatch('reviewed', 'reviewed'));
  assert.doesNotThrow(() => assertApiReportsMatch('reviewed\r\nreport', 'reviewed\nreport'));
  assert.throws(
    () => assertApiReportsMatch('reviewed', 'changed'),
    /Public API report differs from the reviewed baseline/,
  );
});

test('shows only the lines that changed, removed before added', () => {
  assert.throws(
    () => assertApiReportsMatch('same\r\nold\r\nend', 'same\nnew\nend'),
    error => error.message.split('\n').slice(1).join('\n') === '- old\n+ new',
  );
});

test('checks reports without letting API Extractor overwrite the baselines', async () => {
  const calls = [];
  const spawn = (_command, args) => {
    calls.push(args);
    return { status: 0 };
  };
  await checkApiReport({ spawn, read: async () => 'reviewed' });
  assert.equal(calls.length, apiReports.length);
  assert.ok(calls.every(args => !args.includes('--local')));

  calls.length = 0;
  updateApiReports({ spawn });
  assert.equal(calls.length, apiReports.length);
  assert.ok(calls.every(args => args.includes('--local')));
});

test('names every changed report and still fails on other API Extractor errors', async () => {
  const changedReports = [apiReports[0], apiReports.at(-1)];
  await assert.rejects(
    checkApiReport({
      spawn: () => ({ status: 1 }),
      read: async path =>
        changedReports.some(report => report.candidatePath === path) ? 'changed' : 'reviewed',
    }),
    /API Extractor failed with exit code 1/,
  );
  await assert.rejects(
    checkApiReport({
      spawn: () => ({ status: 0 }),
      read: async path =>
        changedReports.some(report => report.candidatePath === path) ? 'changed' : 'reviewed',
    }),
    error =>
      /differs from the reviewed baseline/.test(error.message) &&
      changedReports.every(report =>
        error.message.includes(report.baselinePath.split(/[/\\]/).at(-1)),
      ),
  );
});

test('writes every API report with LF line endings on every platform', async () => {
  const configs = (await readdir(resolve(workspaceRoot, 'tools'))).filter(name =>
    /^api-extractor(-[a-z0-9-]+)?\.json$/.test(name),
  );
  assert.ok(configs.length > 1);
  for (const name of configs) {
    const config = JSON.parse(await readWorkspaceFile(`tools/${name}`));
    assert.equal(config.newlineKind, 'lf', name);
  }
});
