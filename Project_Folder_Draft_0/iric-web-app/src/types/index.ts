export type Domain = 'Antenna' | 'Signal Processor' | 'Transmitter' | 'Facilities';
export type HorizonScore = 'Green' | 'Yellow' | 'Red';
export type RecordStatus = 'draft' | 'submitted' | 'approved' | 'closed' | 'culled';
export type ProjectHealth = 'Green' | 'Yellow' | 'Red';

export interface BaseRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: RecordStatus;
  submittedBy: string;
}

// Form 1: SME Known Issue Dossier
export interface KnownIssueDossier extends BaseRecord {
  domain: Domain;
  smeLead: string;
  baselineReference: string;
  failureModeDescription: string;
  evidenceLinks: string[];
  horizonNear: HorizonScore;
  horizonMid: HorizonScore;
  horizonLong: HorizonScore;
  projectedImpactDate: string;
  riskNarrative: string;
  stopRuleCertified: boolean;
}

// Form 2: Technology Gap Narrative & Scoring Form — links to Form 1
export interface GapNarrative extends BaseRecord {
  domain: Domain;
  primaryGapDriver: string;
  linkedDossierIds: string[];
  operationalImpact: string;
  interventionStrategies: string[];
  horizonNear: HorizonScore;
  horizonMid: HorizonScore;
  horizonLong: HorizonScore;
}

// Form 3: Triage "Flash" Dossier
export interface TriageDossier extends BaseRecord {
  domain: Domain;
  triageTrigger: string;
  primaryEvidenceRef: string;
  sparesRemaining: number;
  zeroDayDate: string;
  sunsetStrategy: string;
  queueJumpAuthorized: boolean;
}

// Form 4: Standard Project Proposal — links to Form 1 or 2
export interface ProjectProposal extends BaseRecord {
  projectId: string;
  projectTitle: string;
  domain: Domain;
  linkedGapNarrativeId: string;
  linkedDossierIds: string[];
  currentTRL: number;
  targetTRL: number;
  performanceTarget: string;
  reliabilityTarget: string;
  fundingRequest: number;
  requiredFacilities: string;
  technicalApproach: string;
}

// Form 5: Triage Out-of-Cycle Concurrence Memo — links to Form 3
export interface ConcurrenceMemo extends BaseRecord {
  linkedTriageDossierId: string;
  riskTimingJustification: string;
  resourcePreemptionNotice: string;
  programOfficeAuthorized: boolean;
}

// Form 6: Resource Deconfliction & Allocation Request — links to Form 4
export interface ResourceAllocation extends BaseRecord {
  linkedProjectId: string;
  antennaSMEHrs: number;
  signalProcessorSMEHrs: number;
  thermalModelerHrs: number;
  cadDrafterHrs: number;
  facilityAssetRef: string;
  conflictVerified: boolean;
}

// Form 7: Execution Stoplight Status Report — links to Form 4
export interface StoplightReport extends BaseRecord {
  linkedProjectId: string;
  overallHealth: ProjectHealth;
  recentMilestone: string;
  nextTargetDate: string;
  riskEscapement: string;
  currentTRL: number;
  getRightTriggered: boolean;
}

// Form 8: "Get Right" Action Plan — links to Form 7 and Form 4
export interface GetRightPlan extends BaseRecord {
  linkedStoplightReportId: string;
  linkedProjectId: string;
  rootCauseAnalysis: string;
  correctiveActions: Array<{ action: string; targetDate: string }>;
  dropDeadDate: string;
  requiredMetric: string;
  additionalFundingRequest: number;
  additionalFTERequest: number;
  smeCertified: boolean;
}

// Form 9: GRB Close-Out Report — links to Form 4
export interface GRBCloseOut extends BaseRecord {
  linkedProjectId: string;
  finalTRL: number;
  targetsMet: 'YES' | 'NO' | 'PARTIAL';
  matrixRescoring: 'Retired' | 'Partial' | 'Failed';
  baselineUpdated: boolean;
}

// Form 10: Triage-to-Steady-State Transition Plan — links to Form 3
export interface TransitionPlan extends BaseRecord {
  linkedTriageDossierId: string;
  deployedSolution: string;
  longTermIntegrationPath: string;
  transitionLogged: boolean;
}

export type AppRole = 'sme' | 'portfolio_manager';

export interface AppUser {
  name: string;
  domain?: Domain;
}
