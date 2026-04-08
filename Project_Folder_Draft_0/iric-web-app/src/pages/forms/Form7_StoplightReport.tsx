import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import RecordLinker from '../../components/shared/RecordLinker';
import AuthBlock from '../../components/shared/AuthBlock';
import StatusBadge from '../../components/shared/StatusBadge';
import type { ProjectHealth, StoplightReport } from '../../types';

function blank(): Omit<StoplightReport, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    status: 'draft',
    submittedBy: '',
    linkedProjectId: '',
    overallHealth: 'Green',
    recentMilestone: '',
    nextTargetDate: '',
    riskEscapement: '',
    currentTRL: 4,
    getRightTriggered: false,
  };
}

export default function Form7_StoplightReport() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { stoplightReports, projectProposals, addStoplightReport, updateStoplightReport, currentUser } = useStore();

  const existing = id ? stoplightReports.find(d => d.id === id) : null;
  const [form, setForm] = useState<Omit<StoplightReport, 'id' | 'createdAt' | 'updatedAt'>>(
    existing ?? { ...blank(), submittedBy: currentUser.name }
  );

  const set = (patch: Partial<typeof form>) => setForm(f => ({ ...f, ...patch }));

  const handleLog = () => {
    const updatedForm = { ...form, status: 'submitted' as const };
    if (existing) {
      updateStoplightReport(existing.id, updatedForm);
    } else {
      addStoplightReport(updatedForm);
    }
    navigate('/forms/7');
  };

  const handleTriggerGetRight = () => {
    // Save report first, then navigate to Form 8 with pre-linked report ID
    let reportId = existing?.id;
    if (!existing) {
      // We need to save first to get an ID — add and navigate
      const updatedForm = { ...form, status: 'submitted' as const, getRightTriggered: true };
      const savedId = addStoplightReport(updatedForm);
      reportId = savedId;
    } else {
      updateStoplightReport(existing.id, { ...form, getRightTriggered: true });
    }
    navigate(`/forms/8?stoplightId=${reportId}&projectId=${form.linkedProjectId}`);
  };

  const projectOptions = projectProposals
    .filter(p => p.status === 'approved' || p.status === 'submitted')
    .map(p => ({
      id: p.id,
      title: `${p.projectId}: ${p.projectTitle}`,
      subtitle: `Domain: ${p.domain} | TRL ${p.currentTRL}→${p.targetTRL}`,
    }));

  return (
    <div className="form-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
        <h1>7. Execution Stoplight Status Report</h1>
        {existing && <StatusBadge value={existing.status} />}
      </div>
      <p className="form-help">
        Periodic health check on an executing project. Green = on track. Yellow = manageable risk. Red = critical block
        requiring "Get Right" intervention or culling review.
      </p>

      <RecordLinker
        label="Active Project (Form 4) *"
        placeholder="Select from executing projects..."
        records={projectOptions}
        selectedId={form.linkedProjectId}
        onSelect={v => set({ linkedProjectId: v })}
        required
      />

      <div className="form-group">
        <label>Current TRL</label>
        <input type="number" min={1} max={9} value={form.currentTRL} onChange={e => set({ currentTRL: Number(e.target.value) })} />
      </div>

      <div className="form-group">
        <label>Overall Project Health *</label>
        <div className="radio-group">
          {(['Green', 'Yellow', 'Red'] as ProjectHealth[]).map(h => (
            <label key={h}>
              <input
                type="radio"
                name="health"
                value={h}
                checked={form.overallHealth === h}
                onChange={() => set({ overallHealth: h })}
              />
              {h === 'Green' ? '🟢 GREEN (On Track)' : h === 'Yellow' ? '🟡 YELLOW (Manageable Risks)' : '🔴 RED (Critical Block)'}
            </label>
          ))}
        </div>
      </div>

      <div className="grid-2">
        <div className="form-group">
          <label>Recent Milestone Achieved</label>
          <input type="text" value={form.recentMilestone} placeholder="e.g., Completed vendor RF testing" onChange={e => set({ recentMilestone: e.target.value })} />
        </div>
        <div className="form-group">
          <label>Next Target Date</label>
          <input type="date" value={form.nextTargetDate} onChange={e => set({ nextTargetDate: e.target.value })} />
        </div>
      </div>

      {(form.overallHealth === 'Yellow' || form.overallHealth === 'Red') && (
        <div className="form-group">
          <label style={{ color: form.overallHealth === 'Red' ? 'var(--status-red)' : undefined }}>
            Risk / Escapement Factor *
          </label>
          <textarea
            value={form.riskEscapement}
            required
            placeholder="Describe the specific block or risk. What is causing the delay? What is the impact on the schedule?"
            rows={3}
            onChange={e => set({ riskEscapement: e.target.value })}
          />
        </div>
      )}

      <div className="auth-block">
        <h3>Execution Update</h3>
        <div style={{ display: 'flex', gap: 10, flexDirection: 'column' }}>
          {form.overallHealth === 'Red' && (
            <button
              type="button"
              className="btn btn-warning btn-full"
              onClick={handleTriggerGetRight}
              disabled={!form.linkedProjectId}
            >
              🚨 Trigger "Get Right" Intervention (Form 8)
            </button>
          )}
          <button
            type="button"
            className="btn btn-success btn-full"
            onClick={handleLog}
            disabled={!form.linkedProjectId}
          >
            Log Report &amp; Release Next Increment
          </button>
        </div>
      </div>
    </div>
  );
}
