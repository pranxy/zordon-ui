import { copyFile, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const workspaceRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** Fails on an incomplete build, then adds the files that GitHub Pages expects. */
export async function prepareDocsPages(outputPath) {
  const browser = join(outputPath, 'browser');
  const { routes } = JSON.parse(
    await readFile(join(outputPath, 'prerendered-routes.json'), 'utf8'),
  );
  const paths = Object.keys(routes);
  if (!paths.some(path => path.endsWith('/404')) || paths.length < 2) {
    throw new Error('The documentation build did not prerender its pages.');
  }
  await readFile(join(browser, 'index.html'));
  // GitHub Pages serves this file, with a 404 status, for every unknown path.
  await copyFile(join(browser, '404/index.html'), join(browser, '404.html'));
  await writeFile(join(browser, '.nojekyll'), '');
  return paths.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const count = await prepareDocsPages(join(workspaceRoot, 'dist/docs-pages'));
  console.log(`Prepared ${count} prerendered documentation pages for GitHub Pages.`);
}
