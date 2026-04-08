import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import StopRule from '../../components/shared/StopRule';
import StatusBadge from '../../components/shared/StatusBadge';
import type { Domain, TriageDossier } from '../../types';

const DOMAINS: Domain[] = ['Antenna', 'Signal Processor', 'Transmitter', 'Facilities'];
const TRIGGERS = [
  'Critical Availability Failure (CASREP 3/4)',
  'Imminent Supply Chain Collapse (< 18mo lead)',
  'Infrastructure Gap-Fill',
  'Other Emergent Threat',
];

function blank(): Omit<TriageDossier, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    status: 'draft',
    submittedBy: '',
    domain: 'Antenna',
    triageTrigger: TRIGGERS[0],
    primaryEvidenceRef: '',
    sparesRemaining: 0,
    zeroDayDate: '',
    sunsetStrategy: '',
    queueJumpAuthorized: false,
  };
}

export default function Form3_TriageDossier() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { triageDossiers, addTriageDossier, updateTriageDossier, currentUser } = useStore();

  const existing = id ? triageDossiers.find(d => d.id === id) : null;
  const [form, setForm] = useState<Omit<TriageDossier, 'id' | 'createdAt' | 'updatedAt'>>(
    existing ?? { ...blank(), submittedBy: currentUser.name, domain: currentUser.domain ?? 'Antenna' }
  );

  const set = (patch: Partial<typeof form>) => setForm(f => ({ ...f, ...patch }));

  const handleSubmit = () => {
    const updatedForm = { ...form, status: 'submitted' as const, queueJumpAuthorized: true };
    if (existing) {
      updateTriageDossier(existing.id, updatedForm);
    } else {
      addTriageDossier(updatedForm);
    }
    navigate('/forms/3');
  };

  return (
    <div className="form-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
        <h1>3. Triage "Flash" Dossier</h1>
        {existing && <StatusBadge value={existing.status} />}
      </div>
      <p className="form-help">
        Expedited action request bypassing the biennial cycle. Use only for imminent threats. Do not begin prototyping
        until queue jump is formally authorized by Kratos Management.
      </p>

      <div className="grid-2">
        <div className="form-group">
          <label>Technical Domain</label>
          <select value={form.domain} onChange={e => set({ domain: e.target.value as Domain })}>
            {DOMAINS.map(d => <option key={d}>{d}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Submitted By</label>
          <input type="text" value={form.submittedBy} onChange={e => set({ submittedBy: e.target.value })} />
        </div>
      </div>

      <div className="form-group">
        <label>Triage Engagement Trigger *</label>
        <select value={form.triageTrigger} onChange={e => set({ triageTrigger: e.target.value })}>
          {TRIGGERS.map(t => <option key={t}>{t}</option>)}
        </select>
      </div>

      <div className="form-group">
        <label>Primary Evidence Reference (CASREP / DMSMS Alert ID)</label>
        <input
          type="text"
          value={form.primaryEvidenceRef}
          placeholder="e.g., DMSMS-2024-8821"
          onChange={e => set({ primaryEvidenceRef: e.target.value })}
        />
      </div>

      <div className="grid-2">
        <div className="form-group">
          <label>Current Spares Remaining (units)</label>
          <input
            type="number"
            value={form.sparesRemaining}
            min={0}
            onChange={e => set({ sparesRemaining: Number(e.target.value) })}
          />
        </div>
        <div className="form-group">
          <label>Zero Day / Impact Date *</label>
          <input
            type="date"
            value={form.zeroDayDate}
            required
            onChange={e => set({ zeroDayDate: e.target.value })}
          />
        </div>
      </div>

      <div className="form-group">
        <label>The "Sunset" Rule — Long-Term Transition Strategy *</label>
        <textarea
          value={form.sunsetStrategy}
          required
          placeholder="How will this emergency mitigation transition to long-term sustainment? This triage action MUST have a defined exit strategy before authorization."
          rows={4}
          onChange={e => set({ sunsetStrategy: e.target.value })}
        />
      </div>

      <StopRule
        label="Kratos Management approves preemptive priority. SME acknowledges this action bypasses the biennial cycle and accepts the Sunset Rule obligation."
        checked={form.queueJumpAuthorized}
        onChange={v => set({ queueJumpAuthorized: v })}
        submitLabel="Authorize Triage Execution"
        onSubmit={handleSubmit}
        disabled={!form.zeroDayDate || !form.sunsetStrategy}
        variant="red"
      />
    </div>
  );
}
