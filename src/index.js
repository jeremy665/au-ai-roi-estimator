export {
  WORKING_WEEKS_AU,
  STANDARD_WEEK_HOURS_AU,
  INDUSTRIES,
  SECTOR_ALIASES,
  INDUSTRY_IDS,
  BOTTLENECKS,
  BOTTLENECK_IDS,
  READINESS_LEVELS,
  READINESS_IDS,
  resolveSectorId,
  formatAud,
  calculateRoi,
} from './roi.js';

export {
  READINESS_DIMENSIONS,
  READINESS_CHECKS,
  FIRM_CRITERIA,
  assessAuGovernance,
  scoreAutomationReadiness,
  scoreReadinessChecklist,
  evaluateFirmScorecard,
} from './readiness.js';

import { calculateRoi } from './roi.js';
import { scoreAutomationReadiness } from './readiness.js';

/**
 * Convenience helper returning both the ROI/payback model and 6-point readiness score
 * in a single deterministic call (used by the CLI).
 */
export function estimateAuAiAutomation(options = {}) {
  const roi = calculateRoi(options);
  const readiness = scoreAutomationReadiness({
    ...options,
    sector: roi.inputs.industry,
    hoursPerWeek: roi.inputs.adminHoursPerWeek,
    dataAccess: roi.inputs.dataReadiness,
  });
  return { roi, readiness };
}
