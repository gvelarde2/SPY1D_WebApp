import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import RecordLinker from '../../components/shared/RecordLinker';
import AuthBlock from '../../components/shared/AuthBlock';
import StatusBadge from '../../components/shared/StatusBadge';
import type { Domain, ProjectProposal } from '../../types';

const DOMAINS: Domain[] = ['Antenna', 'Signal Processor', 'Transmitter', 'Facilities'];

function blank(): Omit<ProjectProposal, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    status: 'draft',
    submittedBy: '',
    projectId: '',
    projectTitle: '',
    domain: 'Antenna',
    linkedGapNarrativeId: '',
    linkedDossierIds: [],
    currentTRL: 3,
    targetTRL: 7,
    performanceTarget: '',
    reliabilityTarget: '',
    fundingRequest: 0,
    requiredFacilities: '',
    technicalApproach: '',
  };
}

export default function Form4_ProjectProposal() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { projectProposals, gapNarratives, knownIssueDossiers, addProjectProposal, updateProjectProposal, currentUser } = useStore();

  const existing = id ? projectProposals.find(d => d.id === id) : null;
  const [form, setForm] = useState<Omit<ProjectProposal, 'id' | 'createdAt' | 'updatedAt'>>(
    existing ?? { ...blank(), submittedBy: currentUser.name, domain: currentUser.domain ?? 'Antenna' }
  );
  const [authChecked, setAuthChecked] = useState(false);

  const set = (patch: Partial<typeof form>) => setForm(f => ({ ...f, ...patch }));

  const handleSubmit = () => {
    const updatedForm = { ...form, status: 'submitted' as const };
    if (existing) {
      updateProjectProposal(existing.id, updatedForm);
    } else {
      addProjectProposal(updatedForm);
    }
    navigate('/project-funnel');
  };

  const gapOptions = gapNarratives.map(g => ({
    id: g.id,
    title: g.primaryGapDriver || g.id,
    subtitle: `${g.domain} — ${g.interventionStrategies.join(', ')}`,
  }));

  const dossierOptions = knownIssueDossiers.filter(d => d.status !== 'draft').map(d => ({
    id: d.id,
    title: d.baselineReference || d.id,
    subtitle: `${d.domain} — ${d.smeLead}`,
  }));

  return (
    <div className="form-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
        <h1>4. Standard Project Proposal (Funding Package)</h1>
        {existing && <StatusBadge value={existing.status} />}
      </div>
      <p className="form-help">
        Links a validated gap to a funded engineering initiative. Must reference a Gap Narrative or Known Issue Dossier.
        Submitted for Program Office review and biennial funding concurrence.
      </p>

      <div className="grid-2">
        <div className="form-group">
          <label>Project Identifier (PRJ-###)</label>
          <input
            type="text"
            value={form.projectId}
            placeholder="e.g., PRJ-115"
            onChange={e => set({ projectId: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>Technical Domain</label>
          <select value={form.domain} onChange={e => set({ domain: e.target.value as Domain })}>
            {DOMAINS.map(d => <option key={d}>{d}</option>)}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label>Project Title *</label>
        <input
          type="text"
          value={form.projectTitle}
          required
          placeholder="Descriptive project name"
          onChange={e => set({ projectTitle: e.target.value })}
        />
      </div>

      <RecordLinker
        label="Target Gap Narrative (Form 2)"
        placeholder="Select validated gap narrative..."
        records={gapOptions}
        selectedId={form.linkedGapNarrativeId}
        onSelect={v => set({ linkedGapNarrativeId: v })}
      />

      <div className="form-group">
        <label>Supporting Known Issue Dossiers (Form 1)</label>
        {dossierOptions.length === 0 ? (
          <p className="text-muted text-sm">No submitted dossiers found.</p>
        ) : (
          <div className="checkbox-group" style={{ flexDirection: 'column', gap: 6 }}>
            {dossierOptions.map(d => (
              <label key={d.id}>
                <input
                  type="checkbox"
                  checked={form.linkedDossierIds.includes(d.id)}
                  onChange={() => set({
                    linkedDossierIds: form.linkedDossierIds.includes(d.id)
                      ? form.linkedDossierIds.filter(x => x !== d.id)
                      : [...form.linkedDossierIds, d.id],
                  })}
                />
                <span><strong>{d.title}</strong> — <span className="text-muted">{d.subtitle}</span></span>
              </label>
            ))}
          </div>
        )}
      </div>

      <div className="form-group">
        <label>Technical Approach</label>
        <textarea
          value={form.technicalApproach}
          placeholder="Describe the engineering approach to address the gap."
          rows={3}
          onChange={e => set({ technicalApproach: e.target.value })}
        />
      </div>

      <h2>Maturity &amp; Performance Dimensions</h2>
      <div className="grid-2">
        <div className="form-group">
          <label>Current TRL (1–9)</label>
          <input type="number" min={1} max={9} value={form.currentTRL} onChange={e => set({ currentTRL: Number(e.target.value) })} />
        </div>
        <div className="form-group">
          <label>Target TRL (1–9)</label>
          <input type="number" min={1} max={9} value={form.targetTRL} onChange={e => set({ targetTRL: Number(e.target.value) })} />
        </div>
      </div>
      <div className="grid-2">
        <div className="form-group">
          <label>[P] Performance Metric Target</label>
          <input type="text" value={form.performanceTarget} placeholder="e.g., Gain > 45dB" onChange={e => set({ performanceTarget: e.target.value })} />
        </div>
        <div className="form-group">
          <label>[R] Reliability Metric Target</label>
          <input type="text" value={form.reliabilityTarget} placeholder="e.g., MTBF > 5000 hrs" onChange={e => set({ reliabilityTarget: e.target.value })} />
        </div>
      </div>

      <h2>Resource Requirements</h2>
      <div className="grid-2">
        <div className="form-group">
          <label>Total Funding Request ($)</label>
          <input type="number" min={0} value={form.fundingRequest} onChange={e => set({ fundingRequest: Number(e.target.value) })} />
        </div>
        <div className="form-group">
          <label>Required IRIC Facilities</label>
          <input type="text" value={form.requiredFacilities} placeholder="e.g., Thermal Chamber 2, RF Lab" onChange={e => set({ requiredFacilities: e.target.value })} />
        </div>
      </div>

      <AuthBlock
        title="Program Office Review"
        checkLabel="I confirm this proposal is linked to a validated gap and meets biennial funding criteria."
        checked={authChecked}
        onCheck={setAuthChecked}
        submitLabel="Approve & Release to Execution Funnel"
        onSubmit={handleSubmit}
        disabled={!form.projectTitle}
      />
    </div>
  );
}
