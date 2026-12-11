// Conservative Australian AI automation ROI & 90-day sequencing engine.
// Matches the deterministic modelling engine at https://theaiconsultancy.com.au/#calculator
// Zero runtime dependencies. Node >= 18 ESM.

export const WORKING_WEEKS_AU = 46; // Modelled planning assumption: 52 weeks less 4 weeks annual leave and ~2 weeks public holidays/buffer
export const STANDARD_WEEK_HOURS_AU = 38; // Fair Work Act 2009 NES full-time ordinary weekly hours

export const INDUSTRIES = {
  wholesale: {
    id: 'wholesale',
    label: 'Wholesale, Distribution & Trade',
    shortLabel: 'Wholesale & Distribution',
    defaultHourlyAud: 62,
    captureLow: 0.30,
    captureHigh: 0.48,
    priorityOrder: ['orders', 'quoting', 'finance', 'visibility', 'support'],
    stackHint: 'ERP, Xero/MYOB, email purchase orders, supplier price lists',
    note: 'Highest early payoff usually comes from structured PDF order entry, SKU matching, and repeat quote drafting.',
  },
  professional: {
    id: 'professional',
    label: 'Accounting, Legal & Advisory Firms',
    shortLabel: 'Professional Services',
    defaultHourlyAud: 94,
    captureLow: 0.24,
    captureHigh: 0.42,
    priorityOrder: ['finance', 'quoting', 'support', 'visibility', 'orders'],
    stackHint: 'Practice management, Xero/BGL, document vaults, client email',
    note: 'Client confidentiality and human sign-off gates matter more than speed. Start with internal review and reporting packs.',
  },
  construction: {
    id: 'construction',
    label: 'Construction, Engineering & Field Services',
    shortLabel: 'Construction & Trades',
    defaultHourlyAud: 78,
    captureLow: 0.25,
    captureHigh: 0.44,
    priorityOrder: ['quoting', 'orders', 'finance', 'support', 'visibility'],
    stackHint: 'Simpro/ServiceM8/Procore, tenders, supplier dockets, Xero',
    note: 'Scope extraction, tender checklists, and supplier invoice matching cut rework without disrupting field crews.',
  },
  ecommerce: {
    id: 'ecommerce',
    label: 'E-Commerce, Retail & Multi-Site Brands',
    shortLabel: 'E-Commerce & Retail',
    defaultHourlyAud: 58,
    captureLow: 0.32,
    captureHigh: 0.50,
    priorityOrder: ['visibility', 'support', 'orders', 'finance', 'quoting'],
    stackHint: 'Shopify/WooCommerce, Cin7/NetSuite, helpdesk, product feeds',
    note: 'Structured product pages, AI search visibility, and order-exception triage produce measurable weekly returns.',
  },
  healthcare: {
    id: 'healthcare',
    label: 'Allied Health, Clinics & NDIS Providers',
    shortLabel: 'Health & NDIS',
    defaultHourlyAud: 72,
    captureLow: 0.22,
    captureHigh: 0.38,
    priorityOrder: ['support', 'finance', 'orders', 'visibility', 'quoting'],
    stackHint: 'Cliniko/Halaxy, referral inbox, NDIS claiming, clinical SOPs',
    note: 'Australian Privacy Principles (APP 3 and APP 11) require strict zero-training API boundaries and redaction before automation.',
  },
  saas: {
    id: 'saas',
    label: 'B2B Software & Digital Services',
    shortLabel: 'B2B Software & Tech',
    defaultHourlyAud: 88,
    captureLow: 0.28,
    captureHigh: 0.46,
    priorityOrder: ['visibility', 'quoting', 'support', 'finance', 'orders'],
    stackHint: 'HubSpot/Pipedrive, Linear/Jira, docs, billing and analytics',
    note: 'Buyer-intent search pages, outbound research briefs, and grounded support triage ship cleanly in six weeks.',
  },
};

export const SECTOR_ALIASES = {
  wholesale: 'wholesale',
  distribution: 'wholesale',
  trade: 'wholesale',
  logistics: 'wholesale',
  supply_chain: 'wholesale',
  professional: 'professional',
  accounting: 'professional',
  legal: 'professional',
  advisory: 'professional',
  finance: 'professional',
  construction: 'construction',
  trades: 'construction',
  engineering: 'construction',
  field_services: 'construction',
  ecommerce: 'ecommerce',
  retail: 'ecommerce',
  healthcare: 'healthcare',
  health: 'healthcare',
  ndis: 'healthcare',
  clinics: 'healthcare',
  saas: 'saas',
  software: 'saas',
  tech: 'saas',
  digital: 'saas',
};

export const INDUSTRY_IDS = Object.keys(INDUSTRIES);

export const BOTTLENECKS = {
  visibility: {
    id: 'visibility',
    label: 'Search & AI answer visibility',
    shortLabel: 'Search & AI Visibility',
    leverCode: '01',
    phase2Title: 'Ship commercial search & AI citation architecture',
    phase2Detail: 'Publish structured comparison, service, and entity-backed pages built around how Australian buyers evaluate suppliers in Google and AI answers.',
    deliverable: 'Structured commercial page system, schema graph, and baseline citation log',
    guardrail: 'Editorial fact-check against real service scope before any page goes live.',
    weight: 0.95,
  },
  quoting: {
    id: 'quoting',
    label: 'Sales triage, quoting & proposals',
    shortLabel: 'Sales & Quoting',
    leverCode: '02',
    phase2Title: 'Build human-gated quoting & lead qualification assistant',
    phase2Detail: 'Extract enquiry requirements, pull live price-book rules, and prepare structured draft quotes in your CRM for one-click staff sign-off.',
    deliverable: 'Enquiry parser, price-book lookup pipeline, and CRM draft-quote workflow',
    guardrail: 'Every quote requires named human approval before leaving the business.',
    weight: 1.05,
  },
  orders: {
    id: 'orders',
    label: 'Order entry, PDFs & ERP operations',
    shortLabel: 'Orders & Operations',
    leverCode: '03',
    phase2Title: 'Automate email/PDF order ingestion with exception queue',
    phase2Detail: 'Parse incoming PDFs and emails, match SKUs and unit prices against your ERP rules, post clean orders cleanly, and route anomalies to a human queue.',
    deliverable: 'Document extraction pipeline, SKU validation engine, and ERP integration',
    guardrail: 'Confidence thresholds quarantine any SKU mismatch, quantity outlier, or new customer.',
    weight: 1.15,
  },
  finance: {
    id: 'finance',
    label: 'Invoice reconciliation & board reporting',
    shortLabel: 'Finance & Reporting',
    leverCode: '04',
    phase2Title: 'Deploy automated AP matching & weekly executive ledger',
    phase2Detail: 'Cross-check supplier invoices against purchase orders, flag GST or rate variances, and generate plain-English weekly margin and cashflow summaries.',
    deliverable: 'Three-way invoice checker, variance queue, and scheduled weekly KPI digest',
    guardrail: 'Read-only posting into draft bills; payment release stays strictly with finance.',
    weight: 1.00,
  },
  support: {
    id: 'support',
    label: 'Customer & internal knowledge ops',
    shortLabel: 'Knowledge & Support',
    leverCode: '05',
    phase2Title: 'Launch grounded SOP & ticket triage workspace',
    phase2Detail: 'Index internal procedures, pricing sheets, and compliance manuals so staff get cited draft answers and clean ticket routing in seconds.',
    deliverable: 'Source-cited internal knowledge base, ticket router, and answer audit trail',
    guardrail: 'Every reply cites the exact internal policy line; unknown queries escalate to a human.',
    weight: 0.92,
  },
};

export const BOTTLENECK_IDS = Object.keys(BOTTLENECKS);

export const READINESS_LEVELS = {
  clean: {
    id: 'clean',
    label: 'Structured (cloud ERP/CRM with APIs)',
    factor: 1.0,
    phase1Note: 'Existing cloud records allow baseline capture and direct sandbox testing in Week 1.',
    overheadBaseAud: 4800,
  },
  mixed: {
    id: 'mixed',
    label: 'Mixed (cloud tools plus spreadsheets)',
    factor: 0.86,
    phase1Note: 'Map spreadsheet handoffs alongside cloud APIs in Week 1 to lock one reliable source of truth.',
    overheadBaseAud: 6400,
  },
  scattered: {
    id: 'scattered',
    label: 'Scattered (inboxes, PDFs, legacy files)',
    factor: 0.70,
    phase1Note: 'Dedicate Weeks 1 to 2 to document taxonomy, access controls, and sample dataset cleanup before automating.',
    overheadBaseAud: 8200,
  },
};

export const READINESS_IDS = Object.keys(READINESS_LEVELS);

function clampInt(val, min, max, fallback) {
  if (val === undefined || val === null || val === '') return fallback;
  const n = Math.round(Number(val));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export function resolveSectorId(sectorOrIndustry) {
  const key = String(sectorOrIndustry || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  return SECTOR_ALIASES[key] || 'wholesale';
}

export function formatAud(amount) {
  const n = Math.round(Number(amount) || 0);
  const sign = n < 0 ? '-' : '';
  return `${sign}A$${Math.abs(n).toLocaleString('en-AU')}`;
}

/**
 * Compute conservative Australian AI automation capacity savings, payback framing,
 * and a 3-phase 90-day rollout plan.
 *
 * Parity note: For teamSize in [5, 250] and adminHoursPerWeek in [10, 400],
 * every modelled output matches https://theaiconsultancy.com.au/#calculator identically.
 * Values below 10 hours/week are accepted directly (down to 1 hr/wk) so small-workflow
 * CLI checks receive an honest buy-off-the-shelf verdict instead of silent clamping.
 */
export function calculateRoi(raw = {}) {
  const sectorInput = raw.sector ?? raw.industry;
  const industryId = resolveSectorId(sectorInput);
  const industry = INDUSTRIES[industryId];

  const teamSize = clampInt(raw.staff ?? raw.teamSize, 1, 500, 35);
  // Match live site clamp [5, 250] inside overhead math when within mid-market range,
  // while keeping exact teamSize for display and allowing 1..500 CLI input.
  const effectiveTeamForOverhead = Math.max(5, Math.min(250, teamSize));

  const adminHoursPerWeek = clampInt(
    raw.hoursPerWeek ?? raw.adminHoursPerWeek,
    1,
    400,
    45,
  );
  const hourlyCostAud = clampInt(
    raw.hourlyCost ?? raw.hourlyCostAud,
    30,
    250,
    industry.defaultHourlyAud,
  );

  const readinessInput = raw.dataAccess ?? raw.dataReadiness;
  const readiness = READINESS_LEVELS[readinessInput] || READINESS_LEVELS.mixed;

  const validBottlenecks = Array.isArray(raw.bottlenecks)
    ? [...new Set(raw.bottlenecks.filter((b) => BOTTLENECKS[b]))]
    : [];
  const bottlenecks = validBottlenecks.length ? validBottlenecks : ['orders', 'quoting'];

  const firstLeverId = industry.priorityOrder.find((id) => bottlenecks.includes(id)) || bottlenecks[0];
  const firstLever = BOTTLENECKS[firstLeverId];
  const secondaryIds = bottlenecks.filter((id) => id !== firstLeverId);
  const secondaryLever = secondaryIds.length ? BOTTLENECKS[secondaryIds[0]] : null;

  const avgWeight = bottlenecks.reduce((sum, id) => sum + BOTTLENECKS[id].weight, 0) / bottlenecks.length;
  const focusPenalty = bottlenecks.length >= 4 ? 0.92 : 1.0;
  const effLow = Math.min(0.48, Math.max(0.15, industry.captureLow * readiness.factor * avgWeight * focusPenalty));
  const effHigh = Math.min(0.58, Math.max(effLow + 0.10, industry.captureHigh * readiness.factor * avgWeight * focusPenalty));

  const weeklyHoursLow = Math.max(1, Math.round(adminHoursPerWeek * effLow));
  const weeklyHoursHigh = Math.max(
    weeklyHoursLow,
    Math.min(adminHoursPerWeek, Math.round(adminHoursPerWeek * effHigh)),
  );

  const annualHoursLow = weeklyHoursLow * WORKING_WEEKS_AU;
  const annualHoursHigh = weeklyHoursHigh * WORKING_WEEKS_AU;

  const grossAnnualAudLow = annualHoursLow * hourlyCostAud;
  const grossAnnualAudHigh = annualHoursHigh * hourlyCostAud;

  // Modelled third-party API, hosting, and QA run overhead (explicitly excludes consulting fees)
  const teamOverheadStep = Math.round(effectiveTeamForOverhead * 85);
  const workflowOverheadStep = bottlenecks.length * 1400;
  const estRunCostAud = Math.round((readiness.overheadBaseAud + teamOverheadStep + workflowOverheadStep) / 500) * 500;

  const netAnnualAudLow = Math.max(0, grossAnnualAudLow - estRunCostAud);
  const netAnnualAudHigh = Math.max(0, grossAnnualAudHigh - estRunCostAud);
  const overheadExceedsGross = grossAnnualAudHigh <= estRunCostAud;

  const firstShipWeeks = readiness.id === 'scattered' ? 6 : readiness.id === 'mixed' ? 5 : 4;
  const fteLow = Number((weeklyHoursLow / STANDARD_WEEK_HOURS_AU).toFixed(2));
  const fteHigh = Number((weeklyHoursHigh / STANDARD_WEEK_HOURS_AU).toFixed(2));

  // Honest payback framing
  const monthlyGrossAudLow = Math.round(grossAnnualAudLow / 12);
  const monthlyGrossAudHigh = Math.round(grossAnnualAudHigh / 12);
  const monthlyNetAudLow = Math.round(netAnnualAudLow / 12);
  const monthlyNetAudHigh = Math.round(netAnnualAudHigh / 12);

  const rawBuildBudget = raw.buildBudget ?? raw.buildBudgetAud;
  const buildBudgetAud = rawBuildBudget !== undefined && rawBuildBudget !== null && Number(rawBuildBudget) > 0
    ? Math.round(Number(rawBuildBudget))
    : null;

  let payback;
  if (overheadExceedsGross) {
    payback = {
      customBuildRecommended: false,
      verdict: 'Off-the-shelf software first',
      detail: `Modelled gross annual capacity (${formatAud(grossAnnualAudLow)} to ${formatAud(grossAnnualAudHigh)}/yr) sits at or below typical annual third-party cloud, model, and QA run overhead (${formatAud(estRunCostAud)}/yr). Use built-in ERP, Xero, or CRM automations before funding a custom build.`,
      monthlyNetAudLow,
      monthlyNetAudHigh,
      maxSixMonthPaybackBudgetAudLow: 0,
      maxSixMonthPaybackBudgetAudHigh: 0,
      maxTwelveMonthPaybackBudgetAudLow: 0,
      maxTwelveMonthPaybackBudgetAudHigh: 0,
      buildBudgetAud,
      paybackMonthsFast: null,
      paybackMonthsConservative: null,
    };
  } else {
    const paybackMonthsFast = buildBudgetAud && monthlyNetAudHigh > 0
      ? Number((buildBudgetAud / monthlyNetAudHigh).toFixed(1))
      : null;
    const paybackMonthsConservative = buildBudgetAud && monthlyNetAudLow > 0
      ? Number((buildBudgetAud / monthlyNetAudLow).toFixed(1))
      : null;

    let verdict = 'Strong payback headroom for a scoped single-workflow pilot';
    if (adminHoursPerWeek < 20) {
      verdict = 'Borderline volume: compare native software integrations before custom engineering';
    } else if (netAnnualAudLow === 0) {
      verdict = 'Moderate upside: confirm exact baseline hours in Week 1 before committing build spend';
    }

    const detail = buildBudgetAud
      ? (paybackMonthsConservative !== null
        ? `At a planned build budget of ${formatAud(buildBudgetAud)}, modelled net payback is ${paybackMonthsFast} to ${paybackMonthsConservative} months after deducting ${formatAud(estRunCostAud)}/yr in run overhead.`
        : `At a planned build budget of ${formatAud(buildBudgetAud)}, optimistic net payback is ${paybackMonthsFast} months, while conservative net savings sit near break-even against ${formatAud(estRunCostAud)}/yr run overhead.`)
      : `Modelled net capacity is ${formatAud(monthlyNetAudLow)} to ${formatAud(monthlyNetAudHigh)}/month (${formatAud(netAnnualAudLow)} to ${formatAud(netAnnualAudHigh)}/yr). To achieve a 6-month payback, keep one-off build spend below ${formatAud(Math.round(netAnnualAudLow * 0.5))} to ${formatAud(Math.round(netAnnualAudHigh * 0.5))}.`;

    payback = {
      customBuildRecommended: adminHoursPerWeek >= 20,
      verdict,
      detail,
      monthlyGrossAudLow,
      monthlyGrossAudHigh,
      monthlyNetAudLow,
      monthlyNetAudHigh,
      maxSixMonthPaybackBudgetAudLow: Math.round(netAnnualAudLow * 0.5),
      maxSixMonthPaybackBudgetAudHigh: Math.round(netAnnualAudHigh * 0.5),
      maxTwelveMonthPaybackBudgetAudLow: netAnnualAudLow,
      maxTwelveMonthPaybackBudgetAudHigh: netAnnualAudHigh,
      buildBudgetAud,
      paybackMonthsFast,
      paybackMonthsConservative,
    };
  }

  const phases = [
    {
      code: '01',
      window: 'Weeks 1 to 2',
      title: 'Workflow audit & baseline lock',
      summary: `Shadow ${firstLever.shortLabel.toLowerCase()} end-to-end across your ${industry.stackHint}. ${readiness.phase1Note}`,
      deliverable: 'Signed workflow map, exact current-hour baseline, and data-boundary specification',
    },
    {
      code: '02',
      window: `Weeks 3 to ${firstShipWeeks + 1}`,
      title: firstLever.phase2Title,
      summary: firstLever.phase2Detail,
      deliverable: firstLever.deliverable,
    },
    {
      code: '03',
      window: `Weeks ${firstShipWeeks + 2} to 12`,
      title: secondaryLever
        ? `Handover & phase-two ${secondaryLever.shortLabel.toLowerCase()}`
        : 'Team handover, QA ledger & expansion review',
      summary: secondaryLever
        ? `Train internal owners on exception handling, measure live hours against Week 1 baseline, and scope ${secondaryLever.shortLabel.toLowerCase()} only after the first workflow clears accuracy gates.`
        : 'Train internal workflow owners, verify four weeks of live accuracy and error logs, and hand over all code, prompts, and runbooks.',
      deliverable: 'Internal SOP runbooks, exception-rate dashboard, and 100% client-owned codebase',
    },
  ];

  const riskFlags = [];
  if (industry.id === 'healthcare' || industry.id === 'professional') {
    riskFlags.push({
      level: 'High',
      title: 'Privacy Act 1988 & APP boundaries',
      detail: 'Configure zero-data-retention model endpoints, strip PII before classification where possible, and keep audit logs inside Australian regions.',
    });
  }
  if (readiness.id === 'scattered') {
    riskFlags.push({
      level: 'High',
      title: 'Source-of-truth cleanup comes first',
      detail: 'Automating over conflicting spreadsheets multiplies errors. Weeks 1 to 2 must standardise one intake format before production cutover.',
    });
  }
  if (bottlenecks.length >= 4) {
    riskFlags.push({
      level: 'Medium',
      title: 'Sequence one workflow at a time',
      detail: `You selected ${bottlenecks.length} bottlenecks. Running them simultaneously stalls adoption. Ship ${firstLever.shortLabel} first, prove reliability, then expand.`,
    });
  }
  if (overheadExceedsGross) {
    riskFlags.push({
      level: 'High',
      title: 'Run overhead exceeds gross savings: buy off-the-shelf first',
      detail: `Estimated gross capacity (${formatAud(grossAnnualAudLow)} to ${formatAud(grossAnnualAudHigh)}/yr) sits below typical third-party run and QA overhead (${formatAud(estRunCostAud)}/yr). Use native Xero/CRM automations instead of a custom build.`,
    });
  } else if (adminHoursPerWeek < 20) {
    riskFlags.push({
      level: 'Medium',
      title: 'Check software-first before custom build',
      detail: 'Under 20 manual hours per week, off-the-shelf workflow integrations may beat custom engineering. Validate build vs buy during the Week 1 audit.',
    });
  }
  if (!riskFlags.length) {
    riskFlags.push({
      level: 'Standard',
      title: 'Human approval gate on every external action',
      detail: firstLever.guardrail,
    });
  }

  return {
    inputs: {
      industry: industry.id,
      industryLabel: industry.label,
      industryShort: industry.shortLabel,
      teamSize,
      adminHoursPerWeek,
      hourlyCostAud,
      dataReadiness: readiness.id,
      readinessLabel: readiness.label,
      bottlenecks,
      bottleneckLabels: bottlenecks.map((id) => BOTTLENECKS[id].shortLabel),
      buildBudgetAud,
    },
    metrics: {
      workingWeeks: WORKING_WEEKS_AU,
      capturePctLow: Math.round(effLow * 100),
      capturePctHigh: Math.round(effHigh * 100),
      weeklyHoursLow,
      weeklyHoursHigh,
      annualHoursLow,
      annualHoursHigh,
      fteLow,
      fteHigh,
      grossAnnualAudLow,
      grossAnnualAudHigh,
      estRunCostAud,
      netAnnualAudLow,
      netAnnualAudHigh,
      overheadExceedsGross,
      firstShipWeeks,
    },
    payback,
    firstLever,
    secondaryLever,
    phases,
    riskFlags,
    sectorNote: industry.note,
    assumptions: [
      `Modelled planning assumption: ${WORKING_WEEKS_AU} Australian working weeks per year (52 weeks less 4 weeks annual leave and public holidays).`,
      `Loaded labour cost set at ${formatAud(hourlyCostAud)}/hr (user input or modelled sector baseline; Australian employer on-costs include the 12% ATO Superannuation Guarantee plus leave and payroll on-costs).`,
      `Conservative capture range (${Math.round(effLow * 100)}% to ${Math.round(effHigh * 100)}%) is a modelled assumption reflecting human review time and edge-case handling.`,
      `Deducts ${formatAud(estRunCostAud)}/yr modelled third-party cloud, model, and QA run overhead. Excludes consulting fees.`,
    ],
  };
}
