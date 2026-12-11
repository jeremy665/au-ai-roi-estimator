#!/usr/bin/env node
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  estimateAuAiAutomation,
  formatAud,
  BOTTLENECK_IDS,
} from '../src/index.js';

const VERSION = '1.0.0';

function printHelp() {
  console.log(`au-ai-roi-estimator v${VERSION}
Conservative Australian AUD AI automation ROI, payback framing, and 6-point readiness estimator.
Interactive browser calculator: https://theaiconsultancy.com.au/#calculator

Usage:
  npx au-ai-roi-estimator [options]

Options:
  --staff <number>                 Total staff headcount (default: 35)
  --hours-per-week <number>        Manual weekly hours spent in target workflow(s) (default: 45)
  --hourly-cost <aud>              Loaded AUD hourly cost incl. super and on-costs (default: sector baseline)
  --sector <name>                  wholesale | distribution | professional | accounting | legal |
                                   construction | ecommerce | retail | healthcare | ndis | saas
  --bottlenecks <csv>              Comma list from: ${BOTTLENECK_IDS.join(', ')} (default: orders,quoting)
  --data-access <level>            clean | mixed | scattered (default: mixed)
  --workflow-owner <level>         named | shared | none (default: shared)
  --privacy <class>                public | commercial_pii | sensitive_health | privileged
  --vendor-mode <mode>             au_region | commercial_zdr | consumer (default: commercial_zdr)
  --automated-decision             Flag if workflow makes or substantially assists decisions affecting individuals (APP 1.7-1.9)
  --system-apis <level>            rest_webhook | export_batch | legacy_manual
  --exception-rate <level>         low | moderate | high (default: moderate)
  --build-budget <aud>             Optional one-off implementation budget (AUD) to calculate payback months
  --json                           Output structured JSON instead of formatted text
  -v, --version                    Print package version
  -h, --help                       Show this help text

Example:
  npx au-ai-roi-estimator --staff 40 --hours-per-week 6 --hourly-cost 68 --sector distribution
  npx au-ai-roi-estimator --staff 40 --hours-per-week 35 --hourly-cost 68 --sector distribution --workflow-owner named --data-access clean
`);
}

export function parseCliArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      opts.help = true;
    } else if (arg === '-v' || arg === '--version') {
      opts.version = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--automated-decision') {
      opts.automatedDecision = true;
    } else if (arg.startsWith('--')) {
      const eq = arg.indexOf('=');
      let key;
      let val;
      if (eq !== -1) {
        key = arg.slice(2, eq);
        val = arg.slice(eq + 1);
      } else {
        key = arg.slice(2);
        val = argv[i + 1];
        if (val === undefined || val.startsWith('--')) {
          throw new Error(`Missing value for option --${key}`);
        }
        i++;
      }
      switch (key) {
        case 'staff':
        case 'team-size':
          opts.staff = Number(val);
          break;
        case 'hours-per-week':
        case 'admin-hours':
          opts.hoursPerWeek = Number(val);
          break;
        case 'hourly-cost':
        case 'hourly-cost-aud':
          opts.hourlyCost = Number(val);
          break;
        case 'sector':
        case 'industry':
          opts.sector = val;
          break;
        case 'bottlenecks':
          opts.bottlenecks = val.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
          break;
        case 'data-access':
        case 'readiness':
          opts.dataAccess = val.toLowerCase();
          break;
        case 'workflow-owner':
          opts.workflowOwner = val.toLowerCase();
          break;
        case 'privacy':
          opts.privacy = val.toLowerCase();
          break;
        case 'vendor-mode':
          opts.vendorMode = val.toLowerCase();
          break;
        case 'system-apis':
          opts.systemApis = val.toLowerCase();
          break;
        case 'exception-rate':
          opts.exceptionRate = val.toLowerCase();
          break;
        case 'build-budget':
          opts.buildBudget = Number(val);
          break;
        default:
          throw new Error(`Unknown option: --${key}. Run with --help for valid options.`);
      }
    } else {
      throw new Error(`Unexpected positional argument: ${arg}. Run with --help for usage.`);
    }
  }
  return opts;
}

export function formatReport({ roi, readiness }) {
  const { inputs, metrics, payback, firstLever, riskFlags } = roi;
  const lines = [];
  lines.push('Australian AI Automation ROI & Readiness Estimate');
  lines.push('=================================================');
  lines.push(`Sector:            ${inputs.industryLabel}`);
  lines.push(`Team size:         ${inputs.teamSize} staff`);
  lines.push(`Target volume:     ${inputs.adminHoursPerWeek} manual hrs/week at ${formatAud(inputs.hourlyCostAud)}/hr (loaded AUD)`);
  lines.push(`Data access:       ${inputs.readinessLabel}`);
  lines.push(`Bottlenecks:       ${inputs.bottleneckLabels.join(', ')}`);
  lines.push('');
  lines.push('Conservative AUD Capacity Savings (Modelled, 46 AU Working Weeks)');
  lines.push('-----------------------------------------------------------------');
  lines.push(`Capture band:      ${metrics.capturePctLow}% to ${metrics.capturePctHigh}% of manual hours`);
  lines.push(`Reclaimed time:    ${metrics.weeklyHoursLow} to ${metrics.weeklyHoursHigh} hrs/week (${metrics.annualHoursLow} to ${metrics.annualHoursHigh} hrs/yr | ${metrics.fteLow} to ${metrics.fteHigh} FTE)`);
  lines.push(`Gross capacity:    ${formatAud(metrics.grossAnnualAudLow)} to ${formatAud(metrics.grossAnnualAudHigh)}/yr`);
  lines.push(`Modelled run cost: ${formatAud(metrics.estRunCostAud)}/yr (third-party cloud, model, QA overhead; excludes consulting fees)`);
  lines.push(`Net annual value:  ${formatAud(metrics.netAnnualAudLow)} to ${formatAud(metrics.netAnnualAudHigh)}/yr`);
  lines.push('');
  lines.push('Payback Framing');
  lines.push('---------------');
  lines.push(`Verdict:           ${payback.verdict}`);
  lines.push(`Notes:             ${payback.detail}`);
  lines.push(`First workflow:    ${firstLever.shortLabel} (estimated ${metrics.firstShipWeeks} weeks to first live production build)`);
  lines.push('');
  lines.push(`6-Point Readiness Score: ${readiness.scoreOutOf6}/6 (${readiness.points}/${readiness.maxPoints} pts, ${readiness.pct}%)`);
  lines.push('-----------------------------------------------------------------');
  lines.push(`Tier:              ${readiness.tier}`);
  lines.push(`Summary:           ${readiness.summary}`);
  for (const item of readiness.breakdown) {
    const tag = `[${item.status.toUpperCase().padEnd(7)}]`;
    lines.push(`  ${tag} ${item.label} (${item.score}/2, ${item.value}): ${item.note}`);
  }
  if (readiness.governance.admTransparencyTriggered) {
    lines.push('');
    lines.push('Privacy Act 1988 Notice (APP 1.7 to 1.9, commenced 10 Dec 2026):');
    lines.push('  Automated decision transparency applies if personal information is used in a computer program');
    lines.push('  that makes or substantially assists decisions significantly affecting an individual.');
  }
  lines.push('');
  lines.push('Key Risk Flags');
  lines.push('--------------');
  for (const f of riskFlags) {
    lines.push(`  [${f.level.toUpperCase()}] ${f.title}: ${f.detail}`);
  }
  lines.push('');
  lines.push('Assumptions & Interactive Calculator');
  lines.push('------------------------------------');
  lines.push('All savings and overhead figures are modelled planning assumptions, not guarantees.');
  lines.push('Interactive calculator: https://theaiconsultancy.com.au/#calculator');
  lines.push('Governance & readiness guides: https://theaiconsultancy.com.au/');
  return lines.join('\n');
}

// Run when invoked directly or through an npm/npx .bin symlink
function isDirectExecution() {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isDirectExecution()) {
  try {
    const opts = parseCliArgs(process.argv.slice(2));
    if (opts.help) {
      printHelp();
      process.exit(0);
    }
    if (opts.version) {
      console.log(VERSION);
      process.exit(0);
    }
    const result = estimateAuAiAutomation(opts);
    if (opts.json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log(formatReport(result));
    }
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
