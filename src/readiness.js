// Deterministic 6-point Australian AI automation readiness scorer,
// Privacy Act 1988 / APP 1.7-1.9 governance checker, and evaluation scorecards.
// Aligned with https://theaiconsultancy.com.au/ai-strategy-and-readiness/ and
// https://theaiconsultancy.com.au/ai-governance-australia/

export const READINESS_DIMENSIONS = [
  {
    id: 'dataAccess',
    label: 'Data access & cleanliness',
    options: {
      clean: { score: 2, status: 'Ready', note: 'Structured cloud records ready for baseline capture and sandbox testing.' },
      mixed: { score: 1, status: 'Partial', note: 'Cloud systems paired with spreadsheets; lock one source of truth in Week 1.' },
      scattered: { score: 0, status: 'Gap', note: 'Files scattered across inboxes and PDFs; run a 2-week intake standardisation pass first.' },
    },
  },
  {
    id: 'workflowOwner',
    label: 'Named workflow owner',
    options: {
      named: { score: 2, status: 'Ready', note: 'One senior operational owner accountable for edge cases and weekly sign-off.' },
      shared: { score: 1, status: 'Partial', note: 'Shared across staff; nominate one commercial or ops lead before engineering starts.' },
      none: { score: 0, status: 'Gap', note: 'No operational owner assigned; automation stalls without an internal decision maker.' },
    },
  },
  {
    id: 'privacyExposure',
    label: 'Privacy Act 1988 & APP exposure',
    options: {
      low: { score: 2, status: 'Ready', note: 'Low privacy exposure or commercial zero-data-retention / AU-region controls in place.' },
      elevated: { score: 1, status: 'Partial', note: 'Commercial PII or cross-border API exposure; document APP 6/8 terms and APP 1.7 privacy policy scope.' },
      high: { score: 0, status: 'Gap', note: 'Consumer chat use, unredacted sensitive health/privileged data, or unassessed automated decision-making.' },
    },
  },
  {
    id: 'systemApis',
    label: 'Core system API availability',
    options: {
      rest_webhook: { score: 2, status: 'Ready', note: 'Modern REST API or webhook access (for example Xero, Cin7, HubSpot, Simpro, NetSuite).' },
      export_batch: { score: 1, status: 'Partial', note: 'Scheduled CSV/SFTP exports only; workable for draft queues with batch latency.' },
      legacy_manual: { score: 0, status: 'Gap', note: 'Closed or on-premise software with no API; confirm read/write access before scoping.' },
    },
  },
  {
    id: 'volume',
    label: 'Repeatable weekly volume',
    options: {
      high: { score: 2, status: 'Ready', note: '20+ repeatable manual hours/week supports measurable capacity payback on a scoped pilot.' },
      moderate: { score: 1, status: 'Partial', note: '10 to 19 manual hours/week; compare native software add-ons against custom engineering.' },
      low: { score: 0, status: 'Gap', note: 'Under 10 manual hours/week; off-the-shelf software integrations usually beat a custom build.' },
    },
  },
  {
    id: 'exceptionRate',
    label: 'Exception rate & edge-case clarity',
    options: {
      low: { score: 2, status: 'Ready', note: 'Under 10% irregular cases; clean straight-through rules with a small human exception queue.' },
      moderate: { score: 1, status: 'Partial', note: '10% to 25% edge cases; build confidence routing and collect 50 historical examples before launch.' },
      high: { score: 0, status: 'Gap', note: 'Over 25% irregular cases; standardise intake rules and exception handling before automating.' },
    },
  },
];

// ---------- Privacy Act 1988 & POLA Act 2024 APP Governance Checker ----------

export function assessAuGovernance(raw = {}) {
  const dataClass = ['public', 'commercial_pii', 'sensitive_health', 'privileged'].includes(raw.dataClass)
    ? raw.dataClass
    : 'commercial_pii';
  const impact = ['internal', 'human_draft', 'automated_decision'].includes(raw.impact)
    ? raw.impact
    : 'human_draft';
  const vendor = ['consumer', 'commercial_zdr', 'au_region'].includes(raw.vendor)
    ? raw.vendor
    : 'commercial_zdr';

  let score = 0;
  if (dataClass === 'commercial_pii') score += 2;
  if (dataClass === 'sensitive_health' || dataClass === 'privileged') score += 4;
  if (impact === 'human_draft') score += 1;
  if (impact === 'automated_decision') score += 3;
  if (vendor === 'consumer') score += 4;
  if (vendor === 'commercial_zdr') score += 1;

  let tier = 'Low operational risk (Standard Guardrails)';
  let summary = 'Safe to proceed with a one-page internal AI usage policy, logging, and basic accuracy checks.';
  if (score >= 7 || vendor === 'consumer') {
    tier = 'High governance risk (Mandatory Controls Before Launch)';
    summary = vendor === 'consumer'
      ? 'Stop consumer chat pasting immediately. Moving customer, health, or privileged files into consumer accounts conflicts with APP 11 security expectations and OAIC October 2024 guidance.'
      : 'This workflow touches sensitive Australian data or high-impact decisions. Run a concise Privacy Impact Assessment and lock strict technical boundaries first.';
  } else if (score >= 4) {
    tier = 'Elevated risk (APP & Human-Gate Controls Required)';
    summary = 'Proceed with commercial zero-data-retention APIs, field redaction, documented APP 8 overseas-transfer checks, and mandatory human sign-off.';
  }

  const admTransparencyTriggered = impact === 'automated_decision' && dataClass !== 'public';

  const apps = [
    'APP 1 (Open and transparent management of personal information)',
    'APP 11 (Reasonable technical and organisational security measures; APP 11.3)',
  ];
  if (dataClass === 'sensitive_health') {
    apps.push('APP 3 (Strict consent and collection limits for sensitive health and NDIS records)');
  }
  if (dataClass !== 'public') {
    apps.push('APP 6 (Use personal information strictly for the primary business purpose)');
  }
  if (vendor !== 'au_region' && dataClass !== 'public') {
    apps.push('APP 8 (Cross-border disclosure check on non-Australian inference endpoints)');
  }
  if (admTransparencyTriggered) {
    apps.push('APP 1.7 to 1.9 (Privacy policy disclosure for automated decisions significantly affecting individuals, in force 10 December 2026 under the Privacy and Other Legislation Amendment Act 2024)');
  }

  const controls = [
    vendor === 'consumer'
      ? 'Replace individual consumer chat logins with commercial zero-data-retention API endpoints immediately.'
      : 'Confirm written zero-training and zero-retention contractual clauses from every model vendor.',
    dataClass === 'sensitive_health' || dataClass === 'privileged'
      ? 'Strip or tokenise names, Medicare numbers, TFNs, and dates of birth before model inference wherever possible.'
      : 'Log every input reference, output version, and human approval timestamp inside your own cloud tenant.',
    admTransparencyTriggered
      ? 'Update your APP privacy policy under APP 1.7 and 1.8 to list the kinds of personal information used and the kinds of automated or substantially assisted decisions made, and keep a named human review path.'
      : 'Review exception rates weekly against a 50-record historical accuracy benchmark.',
  ];

  return {
    tier,
    summary,
    apps,
    controls,
    riskScore: score,
    admTransparencyTriggered,
  };
}

/**
 * Score operational and governance readiness across 6 dimensions:
 * 1. dataAccess (clean | mixed | scattered)
 * 2. workflowOwner (named | shared | none)
 * 3. privacyExposure (derived from dataClass / vendorMode / automatedDecision or explicit low | elevated | high)
 * 4. systemApis (rest_webhook | export_batch | legacy_manual)
 * 5. volume (derived from hoursPerWeek or explicit high | moderate | low)
 * 6. exceptionRate (low | moderate | high)
 */
export function scoreAutomationReadiness(raw = {}) {
  const dataAccess = ['clean', 'mixed', 'scattered'].includes(raw.dataAccess)
    ? raw.dataAccess
    : 'mixed';

  const workflowOwner = ['named', 'shared', 'none'].includes(raw.workflowOwner)
    ? raw.workflowOwner
    : 'shared';

  const systemApis = ['rest_webhook', 'export_batch', 'legacy_manual'].includes(raw.systemApis)
    ? raw.systemApis
    : (dataAccess === 'clean' ? 'rest_webhook' : dataAccess === 'scattered' ? 'legacy_manual' : 'export_batch');

  const exceptionRate = ['low', 'moderate', 'high'].includes(raw.exceptionRate)
    ? raw.exceptionRate
    : 'moderate';

  // Volume bucket from explicit bucket or numeric weekly hours
  let volumeBucket = ['high', 'moderate', 'low'].includes(raw.volume) ? raw.volume : null;
  if (!volumeBucket) {
    const hrs = Number(raw.hoursPerWeek ?? raw.adminHoursPerWeek);
    if (Number.isFinite(hrs)) {
      volumeBucket = hrs >= 20 ? 'high' : hrs >= 10 ? 'moderate' : 'low';
    } else {
      volumeBucket = 'moderate';
    }
  }

  // Privacy Act 1988 / APP exposure assessment
  const dataClass = ['public', 'commercial_pii', 'sensitive_health', 'privileged'].includes(raw.privacyDataClass ?? raw.privacy)
    ? (raw.privacyDataClass ?? raw.privacy)
    : (raw.sector === 'healthcare' || raw.industry === 'healthcare'
      ? 'sensitive_health'
      : raw.sector === 'professional' || raw.industry === 'professional'
        ? 'privileged'
        : 'commercial_pii');
  const vendor = ['consumer', 'commercial_zdr', 'au_region'].includes(raw.vendorMode ?? raw.vendor)
    ? (raw.vendorMode ?? raw.vendor)
    : 'commercial_zdr';
  const impact = raw.automatedDecision === true || raw.impact === 'automated_decision'
    ? 'automated_decision'
    : (raw.impact === 'internal' ? 'internal' : 'human_draft');

  const governance = assessAuGovernance({ dataClass, impact, vendor });

  let privacyBucket;
  if (['low', 'elevated', 'high'].includes(raw.privacyExposure)) {
    privacyBucket = raw.privacyExposure;
  } else if (governance.riskScore >= 7 || vendor === 'consumer') {
    privacyBucket = 'high';
  } else if (governance.riskScore >= 3 || governance.admTransparencyTriggered) {
    privacyBucket = 'elevated';
  } else {
    privacyBucket = 'low';
  }

  const selections = {
    dataAccess,
    workflowOwner,
    privacyExposure: privacyBucket,
    systemApis,
    volume: volumeBucket,
    exceptionRate,
  };

  let points = 0;
  const maxPoints = READINESS_DIMENSIONS.length * 2; // 12
  const breakdown = READINESS_DIMENSIONS.map((dim) => {
    const chosen = selections[dim.id];
    const opt = dim.options[chosen];
    points += opt.score;
    return {
      id: dim.id,
      label: dim.label,
      value: chosen,
      score: opt.score,
      maxScore: 2,
      status: opt.status,
      note: opt.note,
    };
  });

  const scoreOutOf6 = Number((points / 2).toFixed(1));
  const pct = Math.round((points / maxPoints) * 100);

  let tier = 'Foundation & governance sprint required first';
  let summary = 'Address data access, workflow ownership, volume, or Privacy Act controls before funding custom automation.';
  if (points >= 10 && privacyBucket !== 'high' && volumeBucket !== 'low') {
    tier = 'Ready for a scoped 4 to 6 week pilot';
    summary = 'Core operational, API, volume, and Privacy Act foundations are in place for a human-gated first build.';
  } else if (volumeBucket === 'low') {
    tier = 'Buy off-the-shelf software first (low weekly volume)';
    summary = 'Weekly manual hours are too low to justify a custom engineering build. Start with native Xero, ERP, or CRM automations.';
  } else if (points >= 6) {
    tier = 'Short 2-week foundation sprint before build';
    summary = 'Close the partial or gap items below during Weeks 1 to 2 before connecting live workflows.';
  }

  const gaps = breakdown.filter((b) => b.score < 2);

  return {
    points,
    maxPoints,
    scoreOutOf6,
    pct,
    tier,
    summary,
    breakdown,
    gaps,
    governance,
  };
}

// ---------- Site-Parity 6-Point Checklist (/ai-strategy-and-readiness/) ----------

export const READINESS_CHECKS = [
  {
    id: 'owner',
    label: 'Named operational owner',
    detail: 'One senior staff member owns the target workflow and can sign off edge cases weekly.',
    fix: 'Assign one commercial or ops lead (not just IT) as workflow owner before starting.',
  },
  {
    id: 'baseline',
    label: 'Current manual hours measured',
    detail: 'You know roughly how many hours per week the workflow consumes and where errors occur.',
    fix: 'Run a 5-day time and rework tally on 30 real transactions to lock your baseline.',
  },
  {
    id: 'apis',
    label: 'Core systems accessible',
    detail: 'Your ERP, CRM, or accounting platform (Xero, NetSuite, Cin7, HubSpot, Simpro) supports API or clean export.',
    fix: 'Confirm API keys or webhook access with your software vendor before scoping integrations.',
  },
  {
    id: 'privacy',
    label: 'Privacy Act & data policy set',
    detail: 'Staff know which customer, financial, or health records cannot be pasted into consumer chat tools.',
    fix: 'Publish a one-page internal AI acceptable-use policy and move staff onto commercial zero-training endpoints.',
  },
  {
    id: 'samples',
    label: '50+ real historical examples ready',
    detail: 'You can share anonymised real PDFs, emails, or tickets to test accuracy before go-live.',
    fix: 'Collect 50 real historical records including messy edge cases to build a pass/fail test set.',
  },
  {
    id: 'approval',
    label: 'Exception sign-off rule agreed',
    detail: 'Leadership agrees that automated outputs stay in draft or exception queues until accuracy is proven.',
    fix: 'Define exact confidence thresholds and human review sign-off before connecting live dispatch.',
  },
];

export function scoreReadinessChecklist(checkedIds = []) {
  const set = new Set(Array.isArray(checkedIds) ? checkedIds : []);
  const passed = READINESS_CHECKS.filter((c) => set.has(c.id));
  const missing = READINESS_CHECKS.filter((c) => !set.has(c.id));
  const count = passed.length;

  let tier = 'Governance & foundation required first';
  let summary = 'Jumping straight into tooling now creates shadow IT and brittle demos. Clear the missing foundations below during a 2-week diagnostic sprint.';
  if (count >= 5) {
    tier = 'Ready for 6-week pilot build';
    summary = 'Your commercial, technical, and governance prerequisites are in place. Move straight into a scoped workflow audit and first live build.';
  } else if (count >= 3) {
    tier = 'Short foundation sprint first';
    summary = 'You have enough structure to start, provided Weeks 1 to 2 close the remaining data, policy, or ownership gaps before build begins.';
  }

  return {
    count,
    total: READINESS_CHECKS.length,
    tier,
    summary,
    missingFixes: missing.map((m) => ({ id: m.id, label: m.label, fix: m.fix })),
  };
}

// ---------- Site-Parity Firm Evaluation Scorecard (/ai-consulting-firm/) ----------

export const FIRM_CRITERIA = [
  {
    id: 'named_builders',
    label: 'Names the actual engineers shipping your workflows',
    redFlagQuestion: 'Who specifically writes and deploys our integration code in Week 3, and can we speak with them before signing?',
  },
  {
    id: 'working_pilot',
    label: 'Commits to a working production workflow inside 6 weeks',
    redFlagQuestion: 'What exact live workflow will our staff use by Week 6, and how will we test it on real company data?',
  },
  {
    id: 'human_gates',
    label: 'Specifies human-approval and rollback rules upfront',
    redFlagQuestion: 'Show us how your system quarantines low-confidence outputs and reverts cleanly if an integration breaks.',
  },
  {
    id: 'client_ownership',
    label: 'Deploys inside your cloud tenant with 100% IP transfer',
    redFlagQuestion: 'Do we own all source code, prompts, and infrastructure inside our own cloud account from day one?',
  },
  {
    id: 'baseline_metrics',
    label: 'Measures ROI against a locked Week 1 time baseline',
    redFlagQuestion: 'How will we measure baseline hours per transaction before launch and verify error rates 30 days after?',
  },
  {
    id: 'privacy_au',
    label: 'Documents Australian Privacy Act & zero-training API terms',
    redFlagQuestion: 'Where is our data processed, which endpoints have zero-data-retention enabled, and how are APPs satisfied?',
  },
];

export function evaluateFirmScorecard(answers = {}) {
  let score = 0;
  const maxScore = FIRM_CRITERIA.length * 2;
  const gaps = [];
  for (const c of FIRM_CRITERIA) {
    const raw = Number(answers[c.id]);
    const val = raw === 2 ? 2 : raw === 1 ? 1 : 0;
    score += val;
    if (val < 2) gaps.push({ id: c.id, label: c.label, question: c.redFlagQuestion, val });
  }
  gaps.sort((a, b) => a.val - b.val);

  let tier = 'High slide-deck risk';
  let summary = 'Too many delivery and ownership terms are missing. Do not sign until the firm puts named builders, IP ownership, and a Week 6 live output in writing.';
  if (score >= 10) {
    tier = 'Strong technical partner';
    summary = 'The proposal covers real engineering delivery, ownership, and governance. Verify references on comparable Australian mid-market stacks.';
  } else if (score >= 6) {
    tier = 'Tighten scope before signing';
    summary = 'Promising fundamentals, but key commercial or governance terms remain vague. Close the open gaps below in the statement of work.';
  }

  return {
    score,
    maxScore,
    pct: Math.round((score / maxScore) * 100),
    tier,
    summary,
    topQuestions: gaps.slice(0, 3).map((g) => g.question),
    gapCount: gaps.length,
  };
}
