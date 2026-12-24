import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import test from 'node:test';

const publishWorkflow = await readFile('.github/workflows/publish.yml', 'utf8');
const versionWorkflow = await readFile('.github/workflows/version-packages.yml', 'utf8');
const docsWorkflow = await readFile('.github/workflows/deploy-docs.yml', 'utf8');

test('publishing requires an explicit GitHub Release and protected OIDC environment', () => {
  assert.match(publishWorkflow, /release:\s*\n\s+types:\s*\n\s+- published/);
  assert.match(publishWorkflow, /environment: npm/);
  assert.match(publishWorkflow, /id-token: write/);
  assert.match(publishWorkflow, /npm run release:package-dry-run/);
});

test('publishing uses the validated explicit dist-tag and provenance without a long-lived token', () => {
  assert.match(publishWorkflow, /--tag "\$NPM_DIST_TAG" --provenance/);
  assert.doesNotMatch(publishWorkflow, /NPM_TOKEN|NODE_AUTH_TOKEN/);
  assert.match(publishWorkflow, /release-contract\.mjs/);
});

test('stable releases require master while prereleases require their matching release branch', () => {
  assert.match(publishWorkflow, /git merge-base --is-ancestor HEAD origin\/master/);
  assert.match(publishWorkflow, /origin\/release\/\$NPM_DIST_TAG/);
});

test('release workflows pin third-party actions to immutable revisions', () => {
  for (const workflow of [publishWorkflow, versionWorkflow, docsWorkflow]) {
    const actionReferences = [...workflow.matchAll(/uses:\s+[^\s@]+@([^\s]+)/g)].map(
      match => match[1],
    );
    assert.ok(actionReferences.length > 0);
    assert.ok(actionReferences.every(reference => /^[0-9a-f]{40}$/.test(reference)));
  }
});

test('documentation deploys only revisions of master that passed CI', () => {
  assert.match(docsWorkflow, /workflow_run:\s*\n\s+workflows:\s*\n\s+- CI/);
  assert.match(docsWorkflow, /workflow_run\.conclusion == 'success'/);
  assert.match(docsWorkflow, /workflow_run\.event == 'push'/);
  assert.match(docsWorkflow, /ref: \$\{\{ github\.event\.workflow_run\.head_sha/);
  assert.match(docsWorkflow, /npm run build:docs:pages/);
});

test('every workflow reads its Node version from .nvmrc', async () => {
  assert.match(await readFile('.nvmrc', 'utf8'), /^\d+\.\d+\.\d+\s*$/);
  for (const name of await readdir('.github/workflows')) {
    const workflow = await readFile(`.github/workflows/${name}`, 'utf8');
    const setups = workflow.match(/uses: actions\/setup-node@/g) ?? [];
    const versions = workflow.match(/node-version-file: \.nvmrc/g) ?? [];
    assert.equal(versions.length, setups.length, name);
    assert.doesNotMatch(workflow, /node-version:/, name);
  }
});

test('version PR automation cannot request npm OIDC or publish packages', () => {
  assert.match(versionWorkflow, /pull-requests: write/);
  assert.doesNotMatch(versionWorkflow, /id-token: write|npm publish|NODE_AUTH_TOKEN|NPM_TOKEN/);
});

test('stable version PR automation is disabled while the package manifest is prerelease', () => {
  assert.match(versionWorkflow, /enabled=' \+ !version\.includes\('-'\)/);
  assert.match(versionWorkflow, /if: steps\.version-mode\.outputs\.enabled == 'true'/);
});
