export declare const WORKING_WEEKS_AU: number;
export declare const STANDARD_WEEK_HOURS_AU: number;
export declare const INDUSTRY_IDS: string[];
export declare const BOTTLENECK_IDS: string[];
export declare const READINESS_IDS: string[];

export interface RoiOptions {
  staff?: number;
  teamSize?: number;
  hoursPerWeek?: number;
  adminHoursPerWeek?: number;
  hourlyCost?: number;
  hourlyCostAud?: number;
  sector?: string;
  industry?: string;
  bottlenecks?: string[];
  dataAccess?: 'clean' | 'mixed' | 'scattered';
  dataReadiness?: 'clean' | 'mixed' | 'scattered';
  buildBudget?: number;
  buildBudgetAud?: number;
}

export interface ReadinessOptions {
  dataAccess?: 'clean' | 'mixed' | 'scattered';
  workflowOwner?: 'named' | 'shared' | 'none';
  privacy?: 'public' | 'commercial_pii' | 'sensitive_health' | 'privileged';
  privacyDataClass?: 'public' | 'commercial_pii' | 'sensitive_health' | 'privileged';
  privacyExposure?: 'low' | 'elevated' | 'high';
  vendorMode?: 'au_region' | 'commercial_zdr' | 'consumer';
  vendor?: 'au_region' | 'commercial_zdr' | 'consumer';
  automatedDecision?: boolean;
  impact?: 'internal' | 'human_draft' | 'automated_decision';
  systemApis?: 'rest_webhook' | 'export_batch' | 'legacy_manual';
  volume?: 'high' | 'moderate' | 'low';
  hoursPerWeek?: number;
  exceptionRate?: 'low' | 'moderate' | 'high';
  sector?: string;
}

export declare function resolveSectorId(sectorOrIndustry?: string): string;
export declare function formatAud(amount: number): string;
export declare function calculateRoi(options?: RoiOptions): Record<string, any>;
export declare function assessAuGovernance(options?: {
  dataClass?: string;
  impact?: string;
  vendor?: string;
}): Record<string, any>;
export declare function scoreAutomationReadiness(options?: ReadinessOptions): Record<string, any>;
export declare function scoreReadinessChecklist(checkedIds?: string[]): Record<string, any>;
export declare function evaluateFirmScorecard(answers?: Record<string, number>): Record<string, any>;
export declare function estimateAuAiAutomation(options?: RoiOptions & ReadinessOptions): {
  roi: Record<string, any>;
  readiness: Record<string, any>;
};
