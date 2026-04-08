import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import RecordLinker from '../../components/shared/RecordLinker';
import AuthBlock from '../../components/shared/AuthBlock';
import StatusBadge from '../../components/shared/StatusBadge';
import type { GRBCloseOut } from '../../types';

function blank(): Omit<GRBCloseOut, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    status: 'draft',
    submittedBy: '',
    linkedProjectId: '',
    finalTRL: 9,
    targetsMet: 'YES',
    matrixRescoring: 'Retired',
    baselineUpdated: false,
  };
}

export default function Form9_GRBCloseOut() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { grbCloseOuts, projectProposals, addGRBCloseOut, updateGRBCloseOut, currentUser } = useStore();

  const existing = id ? grbCloseOuts.find(d => d.id === id) : null;
  const [form, setForm] = useState<Omit<GRBCloseOut, 'id' | 'createdAt' | 'updatedAt'>>(
    existing ?? { ...blank(), submittedBy: currentUser.name }
  );
  const [authChecked, setAuthChecked] = useState(false);

  const set = (patch: Partial<typeof form>) => setForm(f => ({ ...f, ...patch }));

  const handleSubmit = () => {
    const updatedForm = { ...form, status: 'closed' as const };
    if (existing) {
      updateGRBCloseOut(existing.id, updatedForm);
      // Also close the linked project
    } else {
      addGRBCloseOut(updatedForm);
    }
    navigate('/gap-archives');
  };

  const projectOptions = projectProposals
    .filter(p => p.status === 'approved')
    .map(p => ({
      id: p.id,
      title: `${p.projectId}: ${p.projectTitle}`,
      subtitle: `Domain: ${p.domain} | Target TRL: ${p.targetTRL}`,
    }));

  const selectedProject = projectProposals.find(p => p.id === form.linkedProjectId);

  return (
    <div className="form-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
        <h1>9. Gap Retirement Board (GRB) Close-Out Report</h1>
        {existing && <StatusBadge value={existing.status} />}
      </div>
      <p className="form-help">
        Formal verification that a gap has been mitigated. The GRB evaluates final TRL, Performance/Reliability/
        Maintainability/Cost targets, and determines the gap's new status in the matrix. Certifies release of
        project resources back to the portfolio.
      </p>

      <RecordLinker
        label="Completed Project (Form 4) *"
        placeholder="Select executed project..."
        records={projectOptions}
        selectedId={form.linkedProjectId}
        onSelect={v => set({ linkedProjectId: v })}
        required
      />

      {selectedProject && (
        <div style={{ background: '#f8fafc', border: '1px solid var(--border-color)', borderRadius: 6, padding: '12px 16px', marginBottom: 18, fontSize: '0.88rem' }}>
          <strong>Project Reference:</strong> {selectedProject.projectId} — {selectedProject.projectTitle}<br />
          <span className="text-muted">Target TRL: {selectedProject.targetTRL} | P Target: {selectedProject.performanceTarget} | R Target: {selectedProject.reliabilityTarget}</span>
        </div>
      )}

      <div className="grid-2">
        <div className="form-group">
          <label>Final TRL Achieved</label>
          <input
            type="number"
            min={1}
            max={9}
            value={form.finalTRL}
            onChange={e => set({ finalTRL: Number(e.target.value) })}
          />
        </div>
        <div className="form-group">
          <label>P, R, M, C Targets Met?</label>
          <select value={form.targetsMet} onChange={e => set({ targetsMet: e.target.value as GRBCloseOut['targetsMet'] })}>
            <option value="YES">YES — All targets met</option>
            <option value="PARTIAL">PARTIAL — Some targets met</option>
            <option value="NO">NO — Targets not met</option>
          </select>
        </div>
      </div>

      <div className="form-group">
        <label>Matrix Re-Scoring Output</label>
        <select value={form.matrixRescoring} onChange={e => set({ matrixRescoring: e.target.value as GRBCloseOut['matrixRescoring'] })}>
          <option value="Retired">Full Retirement — Move Gap to GREEN</option>
          <option value="Partial">Partial Mitigation — Move Gap to YELLOW</option>
          <option value="Failed">Unsuccessful — Leave Gap RED &amp; Trigger New Funnel Entry</option>
        </select>
      </div>

      <AuthBlock
        title="GRB Board Certification"
        checkLabel="CAD baselines have been updated and the project Dossier has been archived in the Gap Archives."
        checked={form.baselineUpdated}
        onCheck={v => set({ baselineUpdated: v })}
        submitLabel="Certify Closure & Release Resources"
        onSubmit={handleSubmit}
        disabled={!form.linkedProjectId}
      />
    </div>
  );
}
