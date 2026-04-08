import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import RecordLinker from '../../components/shared/RecordLinker';
import AuthBlock from '../../components/shared/AuthBlock';
import StatusBadge from '../../components/shared/StatusBadge';
import type { TransitionPlan } from '../../types';

const INTEGRATION_PATHS = [
  'Initiate Standard Project Proposal for next biennial cycle',
  'Directly update Layer 3 Roadmap (fix is permanent)',
  'Update Known Issue Dossier (fix failed — gap remains open)',
];

function blank(): Omit<TransitionPlan, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    status: 'draft',
    submittedBy: '',
    linkedTriageDossierId: '',
    deployedSolution: '',
    longTermIntegrationPath: INTEGRATION_PATHS[0],
    transitionLogged: false,
  };
}

export default function Form10_TransitionPlan() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { transitionPlans, triageDossiers, addTransitionPlan, updateTransitionPlan, currentUser } = useStore();

  const existing = id ? transitionPlans.find(d => d.id === id) : null;
  const [form, setForm] = useState<Omit<TransitionPlan, 'id' | 'createdAt' | 'updatedAt'>>(
    existing ?? { ...blank(), submittedBy: currentUser.name }
  );

  const set = (patch: Partial<typeof form>) => setForm(f => ({ ...f, ...patch }));

  const handleSubmit = () => {
    const updatedForm = { ...form, status: 'closed' as const };
    if (existing) {
      updateTransitionPlan(existing.id, updatedForm);
    } else {
      addTransitionPlan(updatedForm);
    }
    navigate('/gap-archives');
  };

  const triageOptions = triageDossiers.map(t => ({
    id: t.id,
    title: `${t.domain} — ${t.triageTrigger}`,
    subtitle: `Zero Day: ${t.zeroDayDate} | Evidence: ${t.primaryEvidenceRef}`,
  }));

  return (
    <div className="form-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
        <h1>10. Triage-to-Steady-State Transition Plan</h1>
        {existing && <StatusBadge value={existing.status} />}
      </div>
      <p className="form-help">
        Prevents triage from becoming the default operating mode. Formally closes a triage sprint, documents what was
        deployed, and defines the long-term integration path. Revokes the queue jump priority upon submission.
      </p>

      <RecordLinker
        label="Completed Triage Project (Form 3) *"
        placeholder="Select completed Triage Sprint..."
        records={triageOptions}
        selectedId={form.linkedTriageDossierId}
        onSelect={v => set({ linkedTriageDossierId: v })}
        required
      />

      <div className="form-group">
        <label>Deployed Solution (Temporary Fix Implemented) *</label>
        <textarea
          value={form.deployedSolution}
          required
          placeholder="What was physically installed or deployed? Be specific — part numbers, configurations, test results."
          rows={3}
          onChange={e => set({ deployedSolution: e.target.value })}
        />
      </div>

      <div className="form-group">
        <label>Long-Term Integration Path</label>
        <select
          value={form.longTermIntegrationPath}
          onChange={e => set({ longTermIntegrationPath: e.target.value })}
        >
          {INTEGRATION_PATHS.map(p => <option key={p}>{p}</option>)}
        </select>
      </div>

      <div style={{ background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 6, padding: '12px 16px', marginBottom: 18, fontSize: '0.88rem' }}>
        <strong>⚠️ Sunset Rule Reminder:</strong> By submitting this plan, you confirm that the triage mitigation was temporary
        and that the queue jump priority is hereby revoked. Future sustainment of this capability must proceed through the
        standard biennial cycle unless a new triage trigger is documented.
      </div>

      <AuthBlock
        title="Transition Certification"
        checkLabel="Analyst confirms all transition paths have been logged in the Layer 3 Roadmap and the Gap Matrix has been updated."
        checked={form.transitionLogged}
        onCheck={v => set({ transitionLogged: v })}
        submitLabel="Sunset Triage & Revoke Queue Jump Priority"
        onSubmit={handleSubmit}
        disabled={!form.linkedTriageDossierId || !form.deployedSolution}
      />
    </div>
  );
}
