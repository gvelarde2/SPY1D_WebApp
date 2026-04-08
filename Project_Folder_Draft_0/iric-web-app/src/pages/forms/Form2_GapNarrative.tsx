import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import HorizonScoring from '../../components/shared/HorizonScoring';
import AuthBlock from '../../components/shared/AuthBlock';
import StatusBadge from '../../components/shared/StatusBadge';
import type { Domain, HorizonScore, GapNarrative } from '../../types';

const DOMAINS: Domain[] = ['Antenna', 'Signal Processor', 'Transmitter', 'Facilities'];
const INTERVENTION_OPTIONS = ['Architecture Change', 'Hardware Refresh', 'Software Update', 'Process/Tooling Change'];

function blank(): Omit<GapNarrative, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    status: 'draft',
    submittedBy: '',
    domain: 'Antenna',
    primaryGapDriver: '',
    linkedDossierIds: [],
    operationalImpact: '',
    interventionStrategies: [],
    horizonNear: 'Green',
    horizonMid: 'Green',
    horizonLong: 'Green',
  };
}

export default function Form2_GapNarrative() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { gapNarratives, knownIssueDossiers, addGapNarrative, updateGapNarrative, currentUser } = useStore();

  const existing = id ? gapNarratives.find(d => d.id === id) : null;
  const [form, setForm] = useState<Omit<GapNarrative, 'id' | 'createdAt' | 'updatedAt'>>(
    existing ?? { ...blank(), submittedBy: currentUser.name, domain: currentUser.domain ?? 'Antenna' }
  );
  const [authChecked, setAuthChecked] = useState(false);

  const set = (patch: Partial<typeof form>) => setForm(f => ({ ...f, ...patch }));

  const toggleIntervention = (opt: string) => {
    set({
      interventionStrategies: form.interventionStrategies.includes(opt)
        ? form.interventionStrategies.filter(x => x !== opt)
        : [...form.interventionStrategies, opt],
    });
  };

  const toggleDossier = (dId: string) => {
    set({
      linkedDossierIds: form.linkedDossierIds.includes(dId)
        ? form.linkedDossierIds.filter(x => x !== dId)
        : [...form.linkedDossierIds, dId],
    });
  };

  const handleSubmit = () => {
    const updatedForm = { ...form, status: 'submitted' as const };
    if (existing) {
      updateGapNarrative(existing.id, updatedForm);
    } else {
      addGapNarrative(updatedForm);
    }
    navigate('/forms/2');
  };

  const availableDossiers = knownIssueDossiers.filter(d => d.status !== 'draft');

  return (
    <div className="form-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
        <h1>2. Technology Gap Narrative &amp; Scoring Form</h1>
        {existing && <StatusBadge value={existing.status} />}
      </div>
      <p className="form-help">
        Executive summary of a validated Red/Yellow gap. Synthesizes evidence from one or more Known Issue Dossiers.
        Defines the implied intervention strategy. Submit to the Project Funnel upon Working Group validation.
      </p>

      <div className="grid-2">
        <div className="form-group">
          <label>Technical Domain</label>
          <select value={form.domain} onChange={e => set({ domain: e.target.value as Domain })}>
            {DOMAINS.map(d => <option key={d}>{d}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Primary Gap Driver</label>
          <input
            type="text"
            value={form.primaryGapDriver}
            placeholder="e.g., Custom MMIC EOL, FPGA Toolchain Obsolescence"
            onChange={e => set({ primaryGapDriver: e.target.value })}
          />
        </div>
      </div>

      <div className="form-group">
        <label>Associated Known Issue Dossier(s)</label>
        {availableDossiers.length === 0 ? (
          <p className="text-muted text-sm">No submitted dossiers found. Submit Form 1 first.</p>
        ) : (
          <div className="checkbox-group" style={{ flexDirection: 'column', gap: 8 }}>
            {availableDossiers.map(d => (
              <label key={d.id}>
                <input
                  type="checkbox"
                  checked={form.linkedDossierIds.includes(d.id)}
                  onChange={() => toggleDossier(d.id)}
                />
                <span><strong>{d.domain}</strong> — {d.baselineReference || d.id} <span className="text-muted">({d.smeLead})</span></span>
              </label>
            ))}
          </div>
        )}
      </div>

      <div className="form-group">
        <label>What Fails &amp; Why It Matters (Operational Impact) *</label>
        <textarea
          value={form.operationalImpact}
          required
          placeholder="Synthesize the failure mode and the direct threat to fleet Availability (Ao). How does this gap threaten the mission?"
          rows={4}
          onChange={e => set({ operationalImpact: e.target.value })}
        />
      </div>

      <div className="form-group">
        <label>Implied Intervention Strategy (select all that apply)</label>
        <div className="checkbox-group">
          {INTERVENTION_OPTIONS.map(opt => (
            <label key={opt}>
              <input
                type="checkbox"
                checked={form.interventionStrategies.includes(opt)}
                onChange={() => toggleIntervention(opt)}
              />
              {opt}
            </label>
          ))}
        </div>
      </div>

      <h2>Horizon Scoring</h2>
      <HorizonScoring
        near={form.horizonNear}
        mid={form.horizonMid}
        long={form.horizonLong}
        onChange={(field, value) => set({ [`horizon${field.charAt(0).toUpperCase() + field.slice(1)}` as 'horizonNear']: value as HorizonScore })}
      />

      <AuthBlock
        title="Working Group Validation"
        checkLabel="Working Group has reviewed and validated this gap narrative."
        checked={authChecked}
        onCheck={setAuthChecked}
        submitLabel="Submit to Project Funnel"
        onSubmit={handleSubmit}
        disabled={!form.operationalImpact}
      />
    </div>
  );
}
