import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  WORKING_WEEKS_AU,
  calculateRoi,
  scoreAutomationReadiness,
  scoreReadinessChecklist,
  assessAuGovernance,
  evaluateFirmScorecard,
  estimateAuAiAutomation,
  resolveSectorId,
  formatAud,
} from '../src/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI_PATH = path.resolve(__dirname, '../bin/cli.js');

test('resolves sector aliases cleanly', () => {
  assert.equal(resolveSectorId('distribution'), 'wholesale');
  assert.equal(resolveSectorId('accounting'), 'professional');
  assert.equal(resolveSectorId('ndis'), 'healthcare');
  assert.equal(resolveSectorId('retail'), 'ecommerce');
  assert.equal(resolveSectorId('trades'), 'construction');
  assert.equal(resolveSectorId('tech'), 'saas');
});

test('matches live calculator outputs on mid-market wholesale baseline', () => {
  const res = calculateRoi({
    industry: 'wholesale',
    teamSize: 35,
    adminHoursPerWeek: 45,
    hourlyCostAud: 62,
    dataReadiness: 'mixed',
    bottlenecks: ['orders', 'quoting'],
  });
  assert.equal(res.metrics.workingWeeks, 46);
  assert.equal(WORKING_WEEKS_AU, 46);
  assert.equal(res.metrics.capturePctLow, 28);
  assert.equal(res.metrics.capturePctHigh, 45);
  assert.equal(res.metrics.weeklyHoursLow, 13);
  assert.equal(res.metrics.weeklyHoursHigh, 20);
  assert.equal(res.metrics.annualHoursLow, 598);
  assert.equal(res.metrics.annualHoursHigh, 920);
  assert.equal(res.metrics.grossAnnualAudLow, 37076);
  assert.equal(res.metrics.grossAnnualAudHigh, 57040);
  assert.equal(res.metrics.estRunCostAud, 12000);
  assert.equal(res.metrics.netAnnualAudLow, 25076);
  assert.equal(res.metrics.netAnnualAudHigh, 45040);
  assert.equal(res.metrics.firstShipWeeks, 5);
  assert.equal(res.firstLever.id, 'orders');
  assert.equal(res.payback.customBuildRecommended, true);
});

test('handles low weekly volume honestly without silent upward clamping', () => {
  const res = calculateRoi({
    staff: 40,
    hoursPerWeek: 6,
    hourlyCost: 68,
    sector: 'distribution',
  });
  assert.equal(res.inputs.industry, 'wholesale');
  assert.equal(res.inputs.adminHoursPerWeek, 6);
  assert.equal(res.metrics.weeklyHoursLow, 2);
  assert.equal(res.metrics.weeklyHoursHigh, 3);
  assert.equal(res.metrics.grossAnnualAudLow, 6256);
  assert.equal(res.metrics.grossAnnualAudHigh, 9384);
  assert.equal(res.metrics.estRunCostAud, 12500);
  assert.equal(res.metrics.overheadExceedsGross, true);
  assert.equal(res.metrics.netAnnualAudHigh, 0);
  assert.equal(res.payback.customBuildRecommended, false);
});

test('computes payback months when buildBudget is supplied', () => {
  const res = calculateRoi({
    staff: 40,
    hoursPerWeek: 35,
    hourlyCost: 68,
    sector: 'distribution',
    dataAccess: 'clean',
    buildBudget: 24000,
  });
  assert.equal(res.metrics.overheadExceedsGross, false);
  assert.equal(res.payback.buildBudgetAud, 24000);
  assert.ok(res.payback.paybackMonthsFast > 0);
  assert.ok(res.payback.paybackMonthsConservative >= res.payback.paybackMonthsFast);
});

test('scores 6-point operational and Privacy Act readiness accurately', () => {
  const ready = scoreAutomationReadiness({
    dataAccess: 'clean',
    workflowOwner: 'named',
    privacy: 'public',
    vendorMode: 'au_region',
    systemApis: 'rest_webhook',
    hoursPerWeek: 35,
    exceptionRate: 'low',
  });
  assert.equal(ready.points, 12);
  assert.equal(ready.scoreOutOf6, 6);
  assert.equal(ready.gaps.length, 0);
  assert.equal(ready.governance.admTransparencyTriggered, false);

  const admRisk = scoreAutomationReadiness({
    dataAccess: 'scattered',
    workflowOwner: 'none',
    privacy: 'sensitive_health',
    vendorMode: 'consumer',
    automatedDecision: true,
    systemApis: 'legacy_manual',
    hoursPerWeek: 25,
    exceptionRate: 'high',
  });
  assert.equal(admRisk.governance.admTransparencyTriggered, true);
  assert.ok(admRisk.governance.apps.some((a) => a.includes('APP 1.7 to 1.9')));
  assert.equal(admRisk.points, 2); // only volume is high (2 pts)
});

test('exports site-parity checklist, governance, and firm scorecard helpers', () => {
  const checklist = scoreReadinessChecklist(['owner', 'baseline', 'apis', 'privacy', 'samples']);
  assert.equal(checklist.count, 5);
  assert.equal(checklist.total, 6);
  assert.equal(checklist.missingFixes.length, 1);

  const gov = assessAuGovernance({ dataClass: 'commercial_pii', impact: 'automated_decision', vendor: 'commercial_zdr' });
  assert.equal(gov.admTransparencyTriggered, true);

  const firm = evaluateFirmScorecard({
    named_builders: 2,
    working_pilot: 2,
    human_gates: 2,
    client_ownership: 2,
    baseline_metrics: 2,
    privacy_au: 2,
  });
  assert.equal(firm.score, 12);
  assert.equal(firm.tier, 'Strong technical partner');
  assert.equal(formatAud(12500), 'A$12,500');
});

test('CLI prints readable report, supports --json, and works via symlink like npx', () => {
  const textOut = execFileSync('node', [
    CLI_PATH,
    '--staff', '40',
    '--hours-per-week', '6',
    '--hourly-cost', '68',
    '--sector', 'distribution',
  ], { encoding: 'utf8' });
  assert.ok(textOut.includes('Wholesale, Distribution & Trade'));
  assert.ok(textOut.includes('6-Point Readiness Score'));
  assert.ok(textOut.includes('https://theaiconsultancy.com.au/#calculator'));

  const jsonOut = execFileSync('node', [
    CLI_PATH,
    '--staff', '40',
    '--hours-per-week', '35',
    '--hourly-cost', '68',
    '--sector', 'distribution',
    '--workflow-owner', 'named',
    '--data-access', 'clean',
    '--automated-decision',
    '--json',
  ], { encoding: 'utf8' });
  const parsed = JSON.parse(jsonOut);
  assert.equal(parsed.roi.inputs.industry, 'wholesale');
  assert.equal(parsed.readiness.governance.admTransparencyTriggered, true);

  // Simulate npx symlink invocation
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'au-ai-roi-bin-'));
  const sym = path.join(tmpDir, 'au-ai-roi-estimator');
  try {
    fs.symlinkSync(CLI_PATH, sym);
    const symOut = execFileSync(sym, ['--version'], { encoding: 'utf8' }).trim();
    assert.equal(symOut, '1.0.0');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('combined helper returns both roi and readiness objects', () => {
  const out = estimateAuAiAutomation({ staff: 25, hoursPerWeek: 30, sector: 'saas' });
  assert.equal(out.roi.inputs.industry, 'saas');
  assert.equal(out.readiness.breakdown.length, 6);
});
