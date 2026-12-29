import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { basename, dirname, resolve } from 'node:path';
import { diff } from 'node:util';

const toolsDirectory = dirname(fileURLToPath(import.meta.url));
const workspaceRoot = resolve(toolsDirectory, '..');
export const apiReports = [
  {
    configPath: resolve(toolsDirectory, 'api-extractor-drawer.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-drawer.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-drawer.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-tabs.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-tabs.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-tabs.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-steps.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-steps.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-steps.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-pagination.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-pagination.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-pagination.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-navbar.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-navbar.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-navbar.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-menu.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-menu.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-menu.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-megamenu.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-megamenu.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-megamenu.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-dock.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-dock.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-dock.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-breadcrumbs.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-breadcrumbs.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-breadcrumbs.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-accordion.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-accordion.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-accordion.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-toast.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-toast.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-toast.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-skeleton.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-skeleton.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-skeleton.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-radial-progress.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-radial-progress.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-radial-progress.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-progress.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-progress.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-progress.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-loading.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-loading.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-loading.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-alert.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-alert.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-alert.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-theme-controller.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-theme-controller.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-theme-controller.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-modal.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-modal.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-modal.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-fab.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-fab.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-fab.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-tooltip.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-tooltip.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-tooltip.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-swap.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-swap.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-swap.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-dropdown.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-dropdown.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-dropdown.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-internal-overlay.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-internal-overlay.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-internal-overlay.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-calendar.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-calendar.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-calendar.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-aura.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-aura.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-aura.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-avatar.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-avatar.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-avatar.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-badge.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-badge.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-badge.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-card.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-card.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-card.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-carousel.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-carousel.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-carousel.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-collapse.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-collapse.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-collapse.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-chat-bubble.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-chat-bubble.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-chat-bubble.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-kbd.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-kbd.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-kbd.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-button.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-button.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-button.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-divider.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-divider.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-divider.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-fieldset.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-fieldset.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-fieldset.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-label.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-label.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-label.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-link.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-link.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-link.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-stat.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-stat.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-stat.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-status.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-status.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-status.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-countdown.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-countdown.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-countdown.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-diff.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-diff.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-diff.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-hover-3d.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-hover-3d.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-hover-3d.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-hover-gallery.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-hover-gallery.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-hover-gallery.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-list.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-list.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-list.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-table.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-table.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-table.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-table-data.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-table-data.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-table-data.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-text-rotate.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-text-rotate.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-text-rotate.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-timeline.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-timeline.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-timeline.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-stack.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-stack.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-stack.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-footer.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-footer.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-footer.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-hero.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-hero.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-hero.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-indicator.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-indicator.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-indicator.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-join.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-join.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-join.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-mask.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-mask.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-mask.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-browser-mockup.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-browser-mockup.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-browser-mockup.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-code-mockup.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-code-mockup.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-code-mockup.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-checkbox.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-checkbox.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-checkbox.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-file-input.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-file-input.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-file-input.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-filter.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-filter.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-filter.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-radio.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-radio.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-radio.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-range.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-range.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-range.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-rating.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-rating.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-rating.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-text-input.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-text-input.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-text-input.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-toggle.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-toggle.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-toggle.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-validator.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-validator.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-validator.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-otp.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-otp.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-otp.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-textarea.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-textarea.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-textarea.api.md'),
  },
  {
    configPath: resolve(toolsDirectory, 'api-extractor-select.json'),
    baselinePath: resolve(workspaceRoot, 'etc/api/zordon-ui-select.api.md'),
    candidatePath: resolve(workspaceRoot, 'temp/api-extractor/zordon-ui-select.api.md'),
  },
];
const apiExtractorPath = resolve(
  workspaceRoot,
  'node_modules/@microsoft/api-extractor/bin/api-extractor',
);

export function assertApiReportsMatch(baseline, candidate) {
  const expected = normalizeNewlines(baseline);
  const actual = normalizeNewlines(candidate);
  if (expected === actual) {
    return;
  }

  throw new Error(
    `Public API report differs from the reviewed baseline. Review the declaration change, then run npm run update:api.\n${describeChanges(expected, actual)}`,
  );
}

/** Lists the changed lines, so a CI log is enough to see what moved. */
function describeChanges(expected, actual) {
  return diff(expected.split('\n'), actual.split('\n'))
    .filter(([operation]) => operation !== 0)
    .map(([operation, line]) => `${operation === 1 ? '-' : '+'} ${line}`)
    .join('\n');
}

function normalizeNewlines(value) {
  return value.replace(/\r\n?/g, '\n');
}

export async function checkApiReport({ spawn = spawnSync, read = readFile } = {}) {
  const problems = [];
  for (const report of apiReports) {
    // Read first, and never pass --local: it makes API Extractor overwrite the reviewed baseline.
    const baseline = await read(report.baselinePath, 'utf8');
    const status = runApiExtractor(report, spawn);
    const candidate = await read(report.candidatePath, 'utf8');
    try {
      assertApiReportsMatch(baseline, candidate);
      // Without --local, warnings also produce a non-zero exit code.
      assertApiExtractorSucceeded(status);
    } catch (error) {
      problems.push(`${basename(report.baselinePath)}: ${error.message}`);
    }
  }
  if (problems.length > 0) throw new Error(problems.join('\n'));
}

export function updateApiReports({ spawn = spawnSync } = {}) {
  for (const report of apiReports) {
    assertApiExtractorSucceeded(runApiExtractor(report, spawn, ['--local']));
  }
}

function runApiExtractor(report, spawn, extraArguments = []) {
  const result = spawn(
    process.execPath,
    ['--no-warnings', apiExtractorPath, 'run', '--config', report.configPath, ...extraArguments],
    {
      cwd: workspaceRoot,
      stdio: 'inherit',
    },
  );
  if (result.error) throw result.error;
  return result.status;
}

function assertApiExtractorSucceeded(status) {
  if (status !== 0) {
    throw new Error(`API Extractor failed with exit code ${status ?? 'unknown'}.`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const command = process.argv[2] ?? 'check';
  const operation =
    command === 'check' ? checkApiReport : command === 'update' ? updateApiReports : null;

  if (!operation) {
    console.error(`Unknown API report command: ${command}. Use \"check\" or \"update\".`);
    process.exitCode = 1;
  } else {
    Promise.resolve(operation()).catch(error => {
      console.error(error instanceof Error ? error.message : error);
      process.exitCode = 1;
    });
  }
}
