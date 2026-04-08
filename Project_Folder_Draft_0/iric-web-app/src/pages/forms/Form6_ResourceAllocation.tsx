import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import RecordLinker from '../../components/shared/RecordLinker';
import AuthBlock from '../../components/shared/AuthBlock';
import StatusBadge from '../../components/shared/StatusBadge';
import type { ResourceAllocation } from '../../types';

const MAX_FTE_HRS = 16; // 0.4 FTE = 16 hrs/wk

function blank(): Omit<ResourceAllocation, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    status: 'draft',
    submittedBy: '',
    linkedProjectId: '',
    antennaSMEHrs: 0,
    signalProcessorSMEHrs: 0,
    thermalModelerHrs: 0,
    cadDrafterHrs: 0,
    facilityAssetRef: '',
    conflictVerified: false,
  };
}

export default function Form6_ResourceAllocation() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { resourceAllocations, projectProposals, addResourceAllocation, updateResourceAllocation, currentUser } = useStore();

  const existing = id ? resourceAllocations.find(d => d.id === id) : null;
  const [form, setForm] = useState<Omit<ResourceAllocation, 'id' | 'createdAt' | 'updatedAt'>>(
    existing ?? { ...blank(), submittedBy: currentUser.name }
  );

  const set = (patch: Partial<typeof form>) => setForm(f => ({ ...f, ...patch }));

  const handleSubmit = () => {
    const updatedForm = { ...form, status: 'approved' as const };
    if (existing) {
      updateResourceAllocation(existing.id, updatedForm);
    } else {
      addResourceAllocation(updatedForm);
    }
    navigate('/forms/6');
  };

  const projectOptions = projectProposals
    .filter(p => p.status === 'approved' || p.status === 'submitted')
    .map(p => ({
      id: p.id,
      title: `${p.projectId}: ${p.projectTitle}`,
      subtitle: `Domain: ${p.domain} | TRL ${p.currentTRL}→${p.targetTRL}`,
    }));

  const smeOver = (hrs: number) => hrs > MAX_FTE_HRS;

  return (
    <div className="form-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
        <h1>6. Resource Deconfliction &amp; Allocation Request</h1>
        {existing && <StatusBadge value={existing.status} />}
      </div>
      <p className="form-help">
        Assigns SME time and IRIC facility assets to an approved project. Must verify no conflicts exist in the master
        schedule. Core SMEs are limited to 0.4 FTE (16 hrs/wk) for technical oversight.
      </p>

      <RecordLinker
        label="Approved Project / Triage Memo (Form 4) *"
        placeholder="Select funded project..."
        records={projectOptions}
        selectedId={form.linkedProjectId}
        onSelect={v => set({ linkedProjectId: v })}
        required
      />

      <h2>Human Capital Task Delegation</h2>
      <p className="form-help" style={{ marginTop: -8 }}>
        Verify requests do not push core SMEs over the 0.4 FTE (16 hrs/wk) limit.
      </p>
      <div className="grid-2">
        <div className="form-group">
          <label style={{ color: smeOver(form.antennaSMEHrs) ? 'var(--status-red)' : undefined }}>
            Antenna SME (Hrs/Wk) {smeOver(form.antennaSMEHrs) && '⚠️ OVER LIMIT'}
          </label>
          <input
            type="number"
            min={0}
            value={form.antennaSMEHrs}
            onChange={e => set({ antennaSMEHrs: Number(e.target.value) })}
            style={{ borderColor: smeOver(form.antennaSMEHrs) ? 'var(--status-red)' : undefined }}
          />
        </div>
        <div className="form-group">
          <label style={{ color: smeOver(form.signalProcessorSMEHrs) ? 'var(--status-red)' : undefined }}>
            Signal Processor SME (Hrs/Wk) {smeOver(form.signalProcessorSMEHrs) && '⚠️ OVER LIMIT'}
          </label>
          <input
            type="number"
            min={0}
            value={form.signalProcessorSMEHrs}
            onChange={e => set({ signalProcessorSMEHrs: Number(e.target.value) })}
            style={{ borderColor: smeOver(form.signalProcessorSMEHrs) ? 'var(--status-red)' : undefined }}
          />
        </div>
        <div className="form-group">
          <label>Thermal Modeler (Hrs/Wk)</label>
          <input type="number" min={0} value={form.thermalModelerHrs} onChange={e => set({ thermalModelerHrs: Number(e.target.value) })} />
        </div>
        <div className="form-group">
          <label>CAD Drafter (Hrs/Wk)</label>
          <input type="number" min={0} value={form.cadDrafterHrs} onChange={e => set({ cadDrafterHrs: Number(e.target.value) })} />
        </div>
      </div>

      <h2>Facility Capital</h2>
      <div className="form-group">
        <label>IRIC Asset / Facility Request</label>
        <input
          type="text"
          value={form.facilityAssetRef}
          placeholder="e.g., Thermal Chamber 2, Lab Bench #3, Antenna Range 1"
          onChange={e => set({ facilityAssetRef: e.target.value })}
        />
      </div>

      <AuthBlock
        title="Conflict Verification"
        checkLabel="Analyst verifies no conflicts exist in the master facility and personnel schedule."
        checked={form.conflictVerified}
        onCheck={v => set({ conflictVerified: v })}
        submitLabel="Authorize Allocations"
        onSubmit={handleSubmit}
        disabled={!form.linkedProjectId}
      />
    </div>
  );
}
