import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import HorizonScoring from '../../components/shared/HorizonScoring';
import StopRule from '../../components/shared/StopRule';
import StatusBadge from '../../components/shared/StatusBadge';
import type { Domain, HorizonScore, KnownIssueDossier } from '../../types';

const DOMAINS: Domain[] = ['Antenna', 'Signal Processor', 'Transmitter', 'Facilities'];

function blank(): Omit<KnownIssueDossier, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    status: 'draft',
    submittedBy: '',
    domain: 'Antenna',
    smeLead: '',
    baselineReference: '',
    failureModeDescription: '',
    evidenceLinks: [],
    horizonNear: 'Green',
    horizonMid: 'Green',
    horizonLong: 'Green',
    projectedImpactDate: '',
    riskNarrative: '',
    stopRuleCertified: false,
  };
}

export default function Form1_KnownIssueDossier() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { knownIssueDossiers, addKnownIssueDossier, updateKnownIssueDossier, currentUser } = useStore();

  const existing = id ? knownIssueDossiers.find(d => d.id === id) : null;

  const [form, setForm] = useState<Omit<KnownIssueDossier, 'id' | 'createdAt' | 'updatedAt'>>(
    existing ?? { ...blank(), smeLead: currentUser.name, submittedBy: currentUser.name, domain: currentUser.domain ?? 'Antenna' }
  );
  const [evidenceInput, setEvidenceInput] = useState('');
  const [saved, setSaved] = useState(false);

  const set = (patch: Partial<typeof form>) => setForm(f => ({ ...f, ...patch }));

  const handleSave = () => {
    if (existing) {
      updateKnownIssueDossier(existing.id, { ...form, status: 'draft' });
    } else {
      addKnownIssueDossier({ ...form, status: 'draft' });
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleSubmit = () => {
    const updatedForm = { ...form, status: 'submitted' as const };
    if (existing) {
      updateKnownIssueDossier(existing.id, updatedForm);
    } else {
      addKnownIssueDossier(updatedForm);
    }
    navigate('/forms/1');
  };

  const addEvidence = () => {
    if (evidenceInput.trim()) {
      set({ evidenceLinks: [...form.evidenceLinks, evidenceInput.trim()] });
      setEvidenceInput('');
    }
  };

  return (
    <div className="form-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
        <h1>1. SME Known Issue Dossier</h1>
        {existing && <StatusBadge value={existing.status} />}
      </div>
      <p className="form-help">
        Evaluates what is becoming unsustainable. Document objective evidence only — do not include project ideation.
        Apply the Stop Rule before submission.
      </p>

      <div className="grid-2">
        <div className="form-group">
          <label>Technical Domain</label>
          <select value={form.domain} onChange={e => set({ domain: e.target.value as Domain })}>
            {DOMAINS.map(d => <option key={d}>{d}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>SME Lead</label>
          <input type="text" value={form.smeLead} onChange={e => set({ smeLead: e.target.value })} />
        </div>
      </div>

      <div className="form-group">
        <label>Current Baseline Reference / Component (LRU / TDP)</label>
        <input
          type="text"
          value={form.baselineReference}
          placeholder="e.g., TDP-ANT-2019-Rev4 / Phase Shifter MMIC (LRU-0042)"
          onChange={e => set({ baselineReference: e.target.value })}
        />
      </div>

      <div className="form-group">
        <label>Failure Mode Description *</label>
        <textarea
          value={form.failureModeDescription}
          required
          placeholder="Describe how the system degrades or will fail. How does the gap manifest? When does it become unavoidable?"
          onChange={e => set({ failureModeDescription: e.target.value })}
        />
      </div>

      <h2>Evidence &amp; Data Sources</h2>
      <div className="form-group">
        <label>Link CASREP / DMSMS / Harvest Yield Reports</label>
        <div className="db-link-group">
          <input
            type="text"
            value={evidenceInput}
            placeholder="Enter report ID (e.g., DMSMS-2024-0042)"
            onChange={e => setEvidenceInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addEvidence()}
          />
          <button type="button" className="btn btn-primary btn-sm" onClick={addEvidence}>+ Add</button>
        </div>
        {form.evidenceLinks.length > 0 && (
          <ul style={{ marginTop: 8, paddingLeft: 18 }}>
            {form.evidenceLinks.map((ev, i) => (
              <li key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                <span>{ev}</span>
                <button
                  type="button"
                  className="btn-link red"
                  onClick={() => set({ evidenceLinks: form.evidenceLinks.filter((_, j) => j !== i) })}
                >remove</button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="form-group">
        <label>Projected Impact Date (when gap becomes unavoidable)</label>
        <input type="date" value={form.projectedImpactDate} onChange={e => set({ projectedImpactDate: e.target.value })} />
      </div>

      <h2>Horizon Scoring</h2>
      <p className="form-help">Rate the severity of the gap across three time horizons.</p>
      <HorizonScoring
        near={form.horizonNear}
        mid={form.horizonMid}
        long={form.horizonLong}
        onChange={(field, value) => set({ [`horizon${field.charAt(0).toUpperCase() + field.slice(1)}` as 'horizonNear']: value as HorizonScore })}
      />

      <div className="form-group">
        <label>Risk Narrative *</label>
        <textarea
          value={form.riskNarrative}
          required
          placeholder="Synthesize the constraint timeline. Cite exactly when the pain becomes unavoidable and what the operational consequence is."
          rows={4}
          onChange={e => set({ riskNarrative: e.target.value })}
        />
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
        <button type="button" className="btn btn-outline" onClick={handleSave}>
          {saved ? '✓ Saved' : 'Save Draft'}
        </button>
      </div>

      <StopRule
        label="I certify this dossier reflects objective evidence and omits solutioneering. I have not suggested a project, vendor, or specific technology replacement."
        checked={form.stopRuleCertified}
        onChange={v => set({ stopRuleCertified: v })}
        submitLabel="Sign & Submit Dossier"
        onSubmit={handleSubmit}
        disabled={!form.failureModeDescription || !form.riskNarrative}
      />
    </div>
  );
}
