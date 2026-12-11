# au-ai-roi-estimator

Zero-dependency MIT CLI and ES module for conservative Australian AUD AI automation capacity modelling, payback framing, and 6-point operational and Privacy Act 1988 readiness scoring.

Built to match the deterministic calculation engine behind the interactive browser calculator at [theaiconsultancy.com.au](https://theaiconsultancy.com.au/) ([AI ROI Calculator](https://theaiconsultancy.com.au/#calculator)).

## Quick start (CLI)

Requires Node.js 18 or newer. Zero runtime dependencies.

```bash
npx au-ai-roi-estimator --staff 40 --hours-per-week 6 --hourly-cost 68 --sector distribution
```

Example for a higher-volume workflow with an optional implementation budget and automated decision check:

```bash
npx au-ai-roi-estimator \
  --staff 40 \
  --hours-per-week 35 \
  --hourly-cost 68 \
  --sector distribution \
  --data-access clean \
  --workflow-owner named \
  --system-apis rest_webhook \
  --exception-rate low \
  --build-budget 24000
```

Add `--json` for machine-readable output suitable for scripts or internal planning spreadsheets.

### CLI options

| Option | Default | Values / Notes |
| --- | --- | --- |
| `--staff <n>` | `35` | Staff headcount (`1` to `500`) |
| `--hours-per-week <n>` | `45` | Repeatable manual hours/week in target workflow(s) (`1` to `400`) |
| `--hourly-cost <aud>` | Sector baseline | Loaded AUD hourly rate including super and leave on-costs |
| `--sector <name>` | `wholesale` | `wholesale`, `distribution`, `professional`, `accounting`, `legal`, `construction`, `ecommerce`, `retail`, `healthcare`, `ndis`, `saas` |
| `--bottlenecks <csv>` | `orders,quoting` | Comma list from `visibility`, `quoting`, `orders`, `finance`, `support` |
| `--data-access <level>` | `mixed` | `clean`, `mixed`, `scattered` |
| `--workflow-owner <level>` | `shared` | `named`, `shared`, `none` |
| `--privacy <class>` | Sector default | `public`, `commercial_pii`, `sensitive_health`, `privileged` |
| `--vendor-mode <mode>` | `commercial_zdr` | `au_region`, `commercial_zdr`, `consumer` |
| `--automated-decision` | `false` | Flag if the program makes or substantially assists decisions significantly affecting an individual (APP 1.7 to 1.9) |
| `--system-apis <level>` | Derived | `rest_webhook`, `export_batch`, `legacy_manual` |
| `--exception-rate <level>` | `moderate` | `low` (<10%), `moderate` (10% to 25%), `high` (>25%) |
| `--build-budget <aud>` | None | Optional one-off implementation budget to compute modelled payback months |
| `--json` | `false` | Print structured JSON |

## Library usage (ESM)

```bash
npm install au-ai-roi-estimator
```

```js
import {
  calculateRoi,
  scoreAutomationReadiness,
  estimateAuAiAutomation,
  assessAuGovernance,
  evaluateFirmScorecard,
} from 'au-ai-roi-estimator';

const { roi, readiness } = estimateAuAiAutomation({
  staff: 40,
  hoursPerWeek: 35,
  hourlyCost: 68,
  sector: 'distribution',
  dataAccess: 'clean',
  workflowOwner: 'named',
  systemApis: 'rest_webhook',
  exceptionRate: 'low',
  buildBudget: 24000,
});

console.log(roi.metrics.netAnnualAudLow, roi.metrics.netAnnualAudHigh);
console.log(readiness.scoreOutOf6, readiness.tier);
```

## How the model works (Assumptions and Australian references)

Every savings, overhead, and capture figure produced by this package is a **modelled planning assumption**, not a guarantee or survey result. Verify your real manual baseline across 30 to 50 historical transactions before committing build budget.

### Cited Australian public references

- **Australian business scale context:** At 30 June 2026 there were 2,814,778 actively trading businesses in Australia, including 996,203 employing businesses (689,600 with 1 to 4 employees, 232,912 with 5 to 19 employees, 68,325 with 20 to 199 employees, and 5,366 with 200+ employees). Source: Australian Bureau of Statistics (ABS), *Counts of Australian Businesses, including Entries and Exits*, July 2022 to June 2026 (released 18 August 2026), [abs.gov.au](https://www.abs.gov.au/statistics/economy/business-indicators/counts-australian-businesses-including-entries-and-exits/jul2022-jun2026).
- **Superannuation on-cost context:** The statutory Australian Superannuation Guarantee rate is 12% for 2025-26 and 2026-27, with Payday Super taking effect from 1 July 2026. Source: Australian Taxation Office (ATO), [ato.gov.au](https://www.ato.gov.au/tax-rates-and-codes/key-superannuation-rates-and-thresholds/super-guarantee).
- **Full-time week conversion:** FTE equivalents divide weekly reclaimed hours by 38 ordinary full-time hours per week (Fair Work Act 2009 National Employment Standards).
- **Privacy Act 1988 and automated decisions:** Under Schedule 1, Part 15 of the *Privacy and Other Legislation Amendment Act 2024* (Cth) (No. 128, 2024), APP 1.7 to 1.9 commenced on 10 December 2026. APP entities that arrange for a computer program to use personal information to make, or do something substantially and directly related to making, a decision that could reasonably be expected to significantly affect an individual's rights or interests must disclose those practices in their privacy policy. Source: Federal Register of Legislation, [legislation.gov.au/C2024A00128](https://www.legislation.gov.au/C2024A00128/asmade/text).

### Modelled planning assumptions (labelled explicitly)

- **46 working weeks per year:** 52 calendar weeks less 4 weeks annual leave and approximately 2 weeks for Australian public holidays and non-productive buffer.
- **Sector default loaded hourly rates (AUD):** Modelled planning baselines (`A$58/hr` e-commerce, `A$62/hr` wholesale/distribution, `A$72/hr` health/NDIS, `A$78/hr` construction/trades, `A$88/hr` B2B software, `A$94/hr` accounting/legal/advisory) intended to reflect wage plus 12% super, leave, and payroll on-costs. Always override with your own `--hourly-cost` figure.
- **Conservative capture bands:** Modelled at 22% to 50% by sector, then multiplied by data-access readiness (`1.0` clean, `0.86` mixed, `0.70` scattered), workflow weight (`0.92` to `1.15`), and a `0.92` focus penalty when 4 or more bottlenecks are tackled at once, capped at `15%` to `58%`. The cap accounts for human sign-off time and exception handling.
- **Modelled annual run overhead:** `readinessBase` (`A$4,800` clean, `A$6,400` mixed, `A$8,200` scattered) plus `teamSize * A$85` plus `bottlenecks.length * A$1,400`, rounded to the nearest `A$500`. Represents typical third-party model, cloud hosting, and ongoing QA maintenance overhead. It excludes consulting or one-off build fees.
- **Low-volume honesty check:** When modelled gross capacity sits at or below annual run overhead (for example, 6 hours/week in a single team), the tool flags off-the-shelf software as the better move instead of inflating ROI.

### 6-point readiness score

Each of six operational and governance dimensions is scored from `0` (Gap) to `2` (Ready), giving a total out of 12 (displayed both out of 6 and out of 12):

1. **Data access & cleanliness:** Structured cloud APIs vs mixed spreadsheets vs scattered PDFs/inboxes.
2. **Named workflow owner:** Single operational lead accountable for edge cases vs shared vs unassigned.
3. **Privacy Act 1988 & APP exposure:** Derived from data class, vendor mode (AU region, commercial zero-data-retention, or consumer chat), and whether automated decision-making (APP 1.7 to 1.9) applies.
4. **Core system API availability:** REST/webhook APIs vs batch exports vs legacy/manual software.
5. **Repeatable weekly volume:** 20+ hrs/week (Ready), 10 to 19 hrs/week (Partial), under 10 hrs/week (Gap, buy software first).
6. **Exception rate & edge-case clarity:** Under 10% (Ready), 10% to 25% (Partial), over 25% (Gap).

## Companion browser tools and guides

- Interactive browser ROI calculator: [theaiconsultancy.com.au/#calculator](https://theaiconsultancy.com.au/#calculator)
- Australian AI consultancy overview: [theaiconsultancy.com.au](https://theaiconsultancy.com.au/)
- 6-point AI readiness checklist: [theaiconsultancy.com.au/ai-strategy-and-readiness/](https://theaiconsultancy.com.au/ai-strategy-and-readiness/)
- Privacy Act 1988 and AI governance checker: [theaiconsultancy.com.au/ai-governance-australia/](https://theaiconsultancy.com.au/ai-governance-australia/)
- AI automation architecture guide: [theaiconsultancy.com.au/ai-automation-agency-australia/](https://theaiconsultancy.com.au/ai-automation-agency-australia/)

## Development and tests

```bash
npm test
```

## License

MIT. Operational planning software only; not legal, tax, or financial advice.
