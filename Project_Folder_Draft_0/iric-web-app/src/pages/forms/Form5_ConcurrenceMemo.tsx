import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import RecordLinker from '../../components/shared/RecordLinker';
import AuthBlock from '../../components/shared/AuthBlock';
import StatusBadge from '../../components/shared/StatusBadge';
import type { ConcurrenceMemo } from '../../types';

function blank(): Omit<ConcurrenceMemo, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    status: 'draft',
    submittedBy: '',
    linkedTriageDossierId: '',
    riskTimingJustification: '',
    resourcePreemptionNotice: '',
    programOfficeAuthorized: false,
  };
}

export default function Form5_ConcurrenceMemo() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { concurrenceMemos, triageDossiers, addConcurrenceMemo, updateConcurrenceMemo, currentUser } = useStore();

  const existing = id ? concurrenceMemos.find(d => d.id === id) : null;
  const [form, setForm] = useState<Omit<ConcurrenceMemo, 'id' | 'createdAt' | 'updatedAt'>>(
    existing ?? { ...blank(), submittedBy: currentUser.name }
  );
  const [authChecked, setAuthChecked] = useState(false);

  const set = (patch: Partial<typeof form>) => setForm(f => ({ ...f, ...patch }));

  const handleSubmit = () => {
    const updatedForm = { ...form, status: 'approved' as const, programOfficeAuthorized: true };
    if (existing) {
      updateConcurrenceMemo(existing.id, updatedForm);
    } else {
      addConcurrenceMemo(updatedForm);
    }
    navigate('/forms/5');
  };

  const triageOptions = triageDossiers.map(t => ({
    id: t.id,
    title: `${t.triageTrigger} — ${t.domain}`,
    subtitle: `Zero Day: ${t.zeroDayDate} | Spares: ${t.sparesRemaining}`,
  }));

  return (
    <div className="form-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
        <h1>5. Triage Out-of-Cycle Concurrence Memo</h1>
        {existing && <StatusBadge value={existing.status} />}
      </div>
      <p className="form-help">
        Program Office authorization for a queue jump. Must reference an approved Triage Flash Dossier (Form 3).
        Formally records the disruption to the biennial cycle and identifies preempted resources.
      </p>

      <RecordLinker
        label="Attached Triage Flash Dossier (Form 3) *"
        placeholder="Select approved Triage Dossier..."
        records={triageOptions}
        selectedId={form.linkedTriageDossierId}
        onSelect={v => set({ linkedTriageDossierId: v })}
        required
      />

      <div className="form-group">
        <label>Risk Timing Justification *</label>
        <textarea
          value={form.riskTimingJustification}
          required
          placeholder="Why must this action bypass the biennial cycle? Cite the specific risk timeline and consequence of delay."
          rows={4}
          onChange={e => set({ riskTimingJustification: e.target.value })}
        />
      </div>

      <div className="form-group">
        <label>Resource Preemption Notice (Queue Jump Impacts)</label>
        <textarea
          value={form.resourcePreemptionNotice}
          placeholder="List any projects being stalled or delayed, and any SME time being redirected. Quantify the impact."
          rows={3}
          onChange={e => set({ resourcePreemptionNotice: e.target.value })}
        />
      </div>

      <AuthBlock
        title="Program Office Authorization"
        checkLabel="Program Office concurs with the queue jump and accepts the documented resource preemption."
        checked={authChecked}
        onCheck={setAuthChecked}
        submitLabel="Concur & Authorize Queue Jump"
        onSubmit={handleSubmit}
        disabled={!form.linkedTriageDossierId || !form.riskTimingJustification}
      />
    </div>
  );
}
