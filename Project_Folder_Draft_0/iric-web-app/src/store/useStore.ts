import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type {
  AppRole, AppUser, Domain,
  KnownIssueDossier, GapNarrative, TriageDossier,
  ProjectProposal, ConcurrenceMemo, ResourceAllocation,
  StoplightReport, GetRightPlan, GRBCloseOut, TransitionPlan,
} from '../types';
import { allSeedData } from '../seed/seedData';

export { uuidv4 };

interface AppStore {
  // Auth / role
  currentRole: AppRole;
  currentUser: AppUser;
  setRole: (role: AppRole) => void;
  setUser: (user: AppUser) => void;

  // Form 1
  knownIssueDossiers: KnownIssueDossier[];
  addKnownIssueDossier: (d: Omit<KnownIssueDossier, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateKnownIssueDossier: (id: string, d: Partial<KnownIssueDossier>) => void;
  removeKnownIssueDossier: (id: string) => void;

  // Form 2
  gapNarratives: GapNarrative[];
  addGapNarrative: (d: Omit<GapNarrative, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateGapNarrative: (id: string, d: Partial<GapNarrative>) => void;
  removeGapNarrative: (id: string) => void;

  // Form 3
  triageDossiers: TriageDossier[];
  addTriageDossier: (d: Omit<TriageDossier, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateTriageDossier: (id: string, d: Partial<TriageDossier>) => void;
  removeTriageDossier: (id: string) => void;

  // Form 4
  projectProposals: ProjectProposal[];
  addProjectProposal: (d: Omit<ProjectProposal, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateProjectProposal: (id: string, d: Partial<ProjectProposal>) => void;
  removeProjectProposal: (id: string) => void;

  // Form 5
  concurrenceMemos: ConcurrenceMemo[];
  addConcurrenceMemo: (d: Omit<ConcurrenceMemo, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateConcurrenceMemo: (id: string, d: Partial<ConcurrenceMemo>) => void;
  removeConcurrenceMemo: (id: string) => void;

  // Form 6
  resourceAllocations: ResourceAllocation[];
  addResourceAllocation: (d: Omit<ResourceAllocation, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateResourceAllocation: (id: string, d: Partial<ResourceAllocation>) => void;
  removeResourceAllocation: (id: string) => void;

  // Form 7
  stoplightReports: StoplightReport[];
  addStoplightReport: (d: Omit<StoplightReport, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateStoplightReport: (id: string, d: Partial<StoplightReport>) => void;
  removeStoplightReport: (id: string) => void;

  // Form 8
  getRightPlans: GetRightPlan[];
  addGetRightPlan: (d: Omit<GetRightPlan, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateGetRightPlan: (id: string, d: Partial<GetRightPlan>) => void;
  removeGetRightPlan: (id: string) => void;

  // Form 9
  grbCloseOuts: GRBCloseOut[];
  addGRBCloseOut: (d: Omit<GRBCloseOut, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateGRBCloseOut: (id: string, d: Partial<GRBCloseOut>) => void;
  removeGRBCloseOut: (id: string) => void;

  // Form 10
  transitionPlans: TransitionPlan[];
  addTransitionPlan: (d: Omit<TransitionPlan, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateTransitionPlan: (id: string, d: Partial<TransitionPlan>) => void;
  removeTransitionPlan: (id: string) => void;

  // Utility
  resetToSeedData: () => void;
}

function makeRecord<T extends object>(d: T) {
  const now = new Date().toISOString();
  return { ...d, id: uuidv4(), createdAt: now, updatedAt: now };
}

function updateRecord<T extends { id: string; updatedAt: string }>(arr: T[], id: string, patch: Partial<T>): T[] {
  return arr.map(item => item.id === id ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item);
}

const SME_DOMAINS: Record<string, Domain> = {
  'A. Chen': 'Signal Processor',
  'B. Torres': 'Transmitter',
  'Dr. John Holaday': 'Antenna',
};

const DEFAULT_SME_USER: AppUser = { name: 'A. Chen', domain: SME_DOMAINS['A. Chen'] };
const DEFAULT_PM_USER: AppUser = { name: 'Dr. John Holaday' };

export const useStore = create<AppStore>()(
  persist(
    (set, get) => ({
      currentRole: 'portfolio_manager',
      currentUser: DEFAULT_PM_USER,
      setRole: (role) => set({
        currentRole: role,
        currentUser: role === 'portfolio_manager' ? DEFAULT_PM_USER : DEFAULT_SME_USER,
      }),
      setUser: (user) => set({ currentUser: user }),

      // Form 1
      knownIssueDossiers: allSeedData.knownIssueDossiers,
      addKnownIssueDossier: (d) => {
        const rec = makeRecord(d) as KnownIssueDossier;
        set(s => ({ knownIssueDossiers: [...s.knownIssueDossiers, rec] }));
        return rec.id;
      },
      updateKnownIssueDossier: (id, d) => set(s => ({ knownIssueDossiers: updateRecord(s.knownIssueDossiers, id, d) })),
      removeKnownIssueDossier: (id) => set(s => ({ knownIssueDossiers: s.knownIssueDossiers.filter(x => x.id !== id) })),

      // Form 2
      gapNarratives: allSeedData.gapNarratives,
      addGapNarrative: (d) => {
        const rec = makeRecord(d) as GapNarrative;
        set(s => ({ gapNarratives: [...s.gapNarratives, rec] }));
        return rec.id;
      },
      updateGapNarrative: (id, d) => set(s => ({ gapNarratives: updateRecord(s.gapNarratives, id, d) })),
      removeGapNarrative: (id) => set(s => ({ gapNarratives: s.gapNarratives.filter(x => x.id !== id) })),

      // Form 3
      triageDossiers: allSeedData.triageDossiers,
      addTriageDossier: (d) => {
        const rec = makeRecord(d) as TriageDossier;
        set(s => ({ triageDossiers: [...s.triageDossiers, rec] }));
        return rec.id;
      },
      updateTriageDossier: (id, d) => set(s => ({ triageDossiers: updateRecord(s.triageDossiers, id, d) })),
      removeTriageDossier: (id) => set(s => ({ triageDossiers: s.triageDossiers.filter(x => x.id !== id) })),

      // Form 4
      projectProposals: allSeedData.projectProposals,
      addProjectProposal: (d) => {
        const rec = makeRecord(d) as ProjectProposal;
        set(s => ({ projectProposals: [...s.projectProposals, rec] }));
        return rec.id;
      },
      updateProjectProposal: (id, d) => set(s => ({ projectProposals: updateRecord(s.projectProposals, id, d) })),
      removeProjectProposal: (id) => set(s => ({ projectProposals: s.projectProposals.filter(x => x.id !== id) })),

      // Form 5
      concurrenceMemos: allSeedData.concurrenceMemos,
      addConcurrenceMemo: (d) => {
        const rec = makeRecord(d) as ConcurrenceMemo;
        set(s => ({ concurrenceMemos: [...s.concurrenceMemos, rec] }));
        return rec.id;
      },
      updateConcurrenceMemo: (id, d) => set(s => ({ concurrenceMemos: updateRecord(s.concurrenceMemos, id, d) })),
      removeConcurrenceMemo: (id) => set(s => ({ concurrenceMemos: s.concurrenceMemos.filter(x => x.id !== id) })),

      // Form 6
      resourceAllocations: allSeedData.resourceAllocations,
      addResourceAllocation: (d) => {
        const rec = makeRecord(d) as ResourceAllocation;
        set(s => ({ resourceAllocations: [...s.resourceAllocations, rec] }));
        return rec.id;
      },
      updateResourceAllocation: (id, d) => set(s => ({ resourceAllocations: updateRecord(s.resourceAllocations, id, d) })),
      removeResourceAllocation: (id) => set(s => ({ resourceAllocations: s.resourceAllocations.filter(x => x.id !== id) })),

      // Form 7
      stoplightReports: allSeedData.stoplightReports,
      addStoplightReport: (d) => {
        const rec = makeRecord(d) as StoplightReport;
        set(s => ({ stoplightReports: [...s.stoplightReports, rec] }));
        return rec.id;
      },
      updateStoplightReport: (id, d) => set(s => ({ stoplightReports: updateRecord(s.stoplightReports, id, d) })),
      removeStoplightReport: (id) => set(s => ({ stoplightReports: s.stoplightReports.filter(x => x.id !== id) })),

      // Form 8
      getRightPlans: allSeedData.getRightPlans,
      addGetRightPlan: (d) => {
        const rec = makeRecord(d) as GetRightPlan;
        set(s => ({ getRightPlans: [...s.getRightPlans, rec] }));
        return rec.id;
      },
      updateGetRightPlan: (id, d) => set(s => ({ getRightPlans: updateRecord(s.getRightPlans, id, d) })),
      removeGetRightPlan: (id) => set(s => ({ getRightPlans: s.getRightPlans.filter(x => x.id !== id) })),

      // Form 9
      grbCloseOuts: allSeedData.grbCloseOuts,
      addGRBCloseOut: (d) => {
        const rec = makeRecord(d) as GRBCloseOut;
        set(s => ({ grbCloseOuts: [...s.grbCloseOuts, rec] }));
        return rec.id;
      },
      updateGRBCloseOut: (id, d) => set(s => ({ grbCloseOuts: updateRecord(s.grbCloseOuts, id, d) })),
      removeGRBCloseOut: (id) => set(s => ({ grbCloseOuts: s.grbCloseOuts.filter(x => x.id !== id) })),

      // Form 10
      transitionPlans: allSeedData.transitionPlans,
      addTransitionPlan: (d) => {
        const rec = makeRecord(d) as TransitionPlan;
        set(s => ({ transitionPlans: [...s.transitionPlans, rec] }));
        return rec.id;
      },
      updateTransitionPlan: (id, d) => set(s => ({ transitionPlans: updateRecord(s.transitionPlans, id, d) })),
      removeTransitionPlan: (id) => set(s => ({ transitionPlans: s.transitionPlans.filter(x => x.id !== id) })),

      resetToSeedData: () => set({ ...allSeedData }),
    }),
    {
      name: 'iric-store',
      // Only seed if localStorage has never been set
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        // If no projects exist yet, seed is already in initial state (set above)
      },
    }
  )
);

// Selectors
export const selectLatestStoplightForProject = (projectId: string) =>
  (store: AppStore) => {
    const reports = store.stoplightReports.filter(r => r.linkedProjectId === projectId);
    return reports.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;
  };

export const selectFTEUtilization = (store: AppStore) => {
  const activeProjects = store.projectProposals.filter(p => p.status === 'approved');
  const activeAllocs = store.resourceAllocations.filter(a =>
    activeProjects.some(p => p.id === a.linkedProjectId)
  );
  const totalByRole = {
    antennaSMEHrs: activeAllocs.reduce((s, a) => s + (a.antennaSMEHrs || 0), 0),
    signalProcessorSMEHrs: activeAllocs.reduce((s, a) => s + (a.signalProcessorSMEHrs || 0), 0),
    thermalModelerHrs: activeAllocs.reduce((s, a) => s + (a.thermalModelerHrs || 0), 0),
    cadDrafterHrs: activeAllocs.reduce((s, a) => s + (a.cadDrafterHrs || 0), 0),
  };
  // 0.4 FTE max = 16 hrs/week
  const MAX_HRS = 16;
  return {
    antenna: { hrs: totalByRole.antennaSMEHrs, pct: Math.round((totalByRole.antennaSMEHrs / MAX_HRS) * 100) },
    signalProcessor: { hrs: totalByRole.signalProcessorSMEHrs, pct: Math.round((totalByRole.signalProcessorSMEHrs / MAX_HRS) * 100) },
    thermalModeler: { hrs: totalByRole.thermalModelerHrs, pct: Math.round((totalByRole.thermalModelerHrs / MAX_HRS) * 100) },
    cadDrafter: { hrs: totalByRole.cadDrafterHrs, pct: Math.round((totalByRole.cadDrafterHrs / MAX_HRS) * 100) },
  };
};
