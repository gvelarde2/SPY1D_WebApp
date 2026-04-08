import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import RecordLinker from '../../components/shared/RecordLinker';
import StopRule from '../../components/shared/StopRule';
import StatusBadge from '../../components/shared/StatusBadge';
import type { GetRightPlan } from '../../types';

function blank(stoplightId = '', projectId = ''): Omit<GetRightPlan, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    status: 'draft',
    submittedBy: '',
    linkedStoplightReportId: stoplightId,
    linkedProjectId: projectId,
    rootCauseAnalysis: '',
    correctiveActions: [{ action: '', targetDate: '' }],
    dropDeadDate: '',
    requiredMetric: '',
    additionalFundingRequest: 0,
    additionalFTERequest: 0,
    smeCertified: false,
  };
}

export default function Form8_GetRightPlan() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { getRightPlans, stoplightReports, projectProposals, addGetRightPlan, updateGetRightPlan, currentUser } = useStore();

  const prefillStoplightId = searchParams.get('stoplightId') ?? '';
  const prefillProjectId = searchParams.get('projectId') ?? '';

  const existing = id ? getRightPlans.find(d => d.id === id) : null;
  const [form, setForm] = useState<Omit<GetRightPlan, 'id' | 'createdAt' | 'updatedAt'>>(
    existing ?? { ...blank(prefillStoplightId, prefillProjectId), submittedBy: currentUser.name }
  );

  const set = (patch: Partial<typeof form>) => setForm(f => ({ ...f, ...patch }));

  const updateAction = (i: number, field: 'action' | 'targetDate', value: string) => {
    const updated = form.correctiveActions.map((a, idx) => idx === i ? { ...a, [field]: value } : a);
    set({ correctiveActions: updated });
  };

  const addAction = () => set({ correctiveActions: [...form.correctiveActions, { action: '', targetDate: '' }] });
  const removeAction = (i: number) => set({ correctiveActions: form.correctiveActions.filter((_, idx) => idx !== i) });

  const handleSubmit = () => {
    const updatedForm = { ...form, status: 'submitted' as const };
    if (existing) {
      updateGetRightPlan(existing.id, updatedForm);
    } else {
      addGetRightPlan(updatedForm);
    }
    navigate('/forms/8');
  };

  const stoplightOptions = stoplightReports.map(r => {
    const proj = projectProposals.find(p => p.id === r.linkedProjectId);
    return {
      id: r.id,
      title: proj ? `${proj.projectId}: ${proj.projectTitle}` : r.id,
      subtitle: `Health: ${r.overallHealth} | ${r.createdAt.split('T')[0]}`,
    };
  });

  const projectOptions = projectProposals
    .filter(p => p.status === 'approved')
    .map(p => ({
      id: p.id,
      title: `${p.projectId}: ${p.projectTitle}`,
      subtitle: `Domain: ${p.domain}`,
    }));

  return (
    <div className="form-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
        <h1>8. "Get Right" Action Plan</h1>
        {existing && <StatusBadge value={existing.status} />}
      </div>
      <p className="form-help">
        Formal recovery strategy for a project that has missed milestones. Establishes the Kratos Culling Threshold —
        a hard drop-dead date and metric that, if missed, triggers project culling and fund reallocation.
      </p>

      <RecordLinker
        label="Associated Stoplight Report (Form 7) *"
        placeholder="Link the failing Stoplight record..."
        records={stoplightOptions}
        selectedId={form.linkedStoplightReportId}
        onSelect={v => set({ linkedStoplightReportId: v })}
        required
      />

      <RecordLinker
        label="Project (Form 4) *"
        placeholder="Select the project..."
        records={projectOptions}
        selectedId={form.linkedProjectId}
        onSelect={v => set({ linkedProjectId: v })}
        required
      />

      <div className="form-group">
        <label>Root Cause Analysis *</label>
        <textarea
          value={form.rootCauseAnalysis}
          required
          placeholder="Why did the project slip? Identify root cause, not symptoms."
          rows={3}
          onChange={e => set({ rootCauseAnalysis: e.target.value })}
        />
      </div>

      <h2>Corrective Actions</h2>
      {form.correctiveActions.map((action, i) => (
        <div key={i} className="corrective-action-row">
          <input
            type="text"
            value={action.action}
            placeholder={`Action item ${i + 1}`}
            onChange={e => updateAction(i, 'action', e.target.value)}
          />
          <input
            type="date"
            value={action.targetDate}
            onChange={e => updateAction(i, 'targetDate', e.target.value)}
            style={{ width: 150 }}
          />
          {form.correctiveActions.length > 1 && (
            <button type="button" className="btn-link red" onClick={() => removeAction(i)}>remove</button>
          )}
        </div>
      ))}
      <button type="button" className="btn btn-outline btn-sm" style={{ marginTop: 6 }} onClick={addAction}>
        + Add Action
      </button>

      <h2>Recovery Resource Request</h2>
      <div className="grid-2">
        <div className="form-group">
          <label>Additional Funding Request ($)</label>
          <input
            type="number"
            min={0}
            value={form.additionalFundingRequest}
            onChange={e => set({ additionalFundingRequest: Number(e.target.value) })}
          />
        </div>
        <div className="form-group">
          <label>Additional FTE Request (e.g., 0.1)</label>
          <input
            type="number"
            min={0}
            step={0.05}
            value={form.additionalFTERequest}
            onChange={e => set({ additionalFTERequest: Number(e.target.value) })}
          />
        </div>
      </div>

      <h2>The Culling Threshold</h2>
      <div className="grid-2">
        <div className="form-group">
          <label>Drop-Dead Date *</label>
          <input
            type="date"
            value={form.dropDeadDate}
            required
            onChange={e => set({ dropDeadDate: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>Required Metric (pass/fail criteria) *</label>
          <input
            type="text"
            value={form.requiredMetric}
            required
            placeholder="e.g., Junction temp < 85°C at full load in HIL"
            onChange={e => set({ requiredMetric: e.target.value })}
          />
        </div>
      </div>

      <StopRule
        label="SME Lead commits to meeting the culling threshold. Failure to meet the metric by the Drop-Dead Date will result in project culling by Kratos Management."
        checked={form.smeCertified}
        onChange={v => set({ smeCertified: v })}
        submitLabel="Approve Recovery Plan"
        onSubmit={handleSubmit}
        disabled={!form.dropDeadDate || !form.requiredMetric || !form.rootCauseAnalysis}
        variant="warning"
      />
    </div>
  );
}
