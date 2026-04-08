import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import StatusBadge from '../components/shared/StatusBadge';
import type { BaseRecord } from '../types';

const FORM_META: Record<number, { title: string; phase: string }> = {
  1:  { title: 'SME Known Issue Dossier', phase: 'Phase 1 – Fact-Finding' },
  2:  { title: 'Technology Gap Narrative & Scoring Form', phase: 'Phase 1 – Fact-Finding' },
  3:  { title: 'Triage "Flash" Dossier', phase: 'Phase 1 – Fact-Finding' },
  4:  { title: 'Standard Project Proposal', phase: 'Phase 2 – Proposals' },
  5:  { title: 'Triage Out-of-Cycle Concurrence Memo', phase: 'Phase 2 – Proposals' },
  6:  { title: 'Resource Deconfliction & Allocation Request', phase: 'Phase 3 – Execution' },
  7:  { title: 'Execution Stoplight Status Report', phase: 'Phase 3 – Execution' },
  8:  { title: '"Get Right" Action Plan', phase: 'Phase 3 – Execution' },
  9:  { title: 'GRB Close-Out Report', phase: 'Phase 4 – Closure' },
  10: { title: 'Triage-to-Steady-State Transition Plan', phase: 'Phase 4 – Closure' },
};

function getLabel(formNumber: number, record: BaseRecord, store: ReturnType<typeof useStore>): string {
  switch (formNumber) {
    case 1: return (store.knownIssueDossiers.find(r => r.id === record.id)?.baselineReference) || record.id;
    case 2: return (store.gapNarratives.find(r => r.id === record.id)?.primaryGapDriver) || record.id;
    case 3: {
      const t = store.triageDossiers.find(r => r.id === record.id);
      return t ? `${t.domain} — ${t.triageTrigger}` : record.id;
    }
    case 4: {
      const p = store.projectProposals.find(r => r.id === record.id);
      return p ? `${p.projectId}: ${p.projectTitle}` : record.id;
    }
    case 5: {
      const m = store.concurrenceMemos.find(r => r.id === record.id);
      const t = m ? store.triageDossiers.find(d => d.id === m.linkedTriageDossierId) : null;
      return t ? `Memo for: ${t.domain} — ${t.triageTrigger}` : record.id;
    }
    case 6: {
      const a = store.resourceAllocations.find(r => r.id === record.id);
      const p = a ? store.projectProposals.find(x => x.id === a.linkedProjectId) : null;
      return p ? `Allocation: ${p.projectId}` : record.id;
    }
    case 7: {
      const r = store.stoplightReports.find(x => x.id === record.id);
      const p = r ? store.projectProposals.find(x => x.id === r.linkedProjectId) : null;
      return p ? `Stoplight: ${p.projectId} (${r?.overallHealth})` : record.id;
    }
    case 8: {
      const g = store.getRightPlans.find(r => r.id === record.id);
      const p = g ? store.projectProposals.find(x => x.id === g.linkedProjectId) : null;
      return p ? `Get Right: ${p.projectId}` : record.id;
    }
    case 9: {
      const g = store.grbCloseOuts.find(r => r.id === record.id);
      const p = g ? store.projectProposals.find(x => x.id === g.linkedProjectId) : null;
      return p ? `GRB: ${p.projectId}` : record.id;
    }
    case 10: {
      const t = store.transitionPlans.find(r => r.id === record.id);
      const d = t ? store.triageDossiers.find(x => x.id === t.linkedTriageDossierId) : null;
      return d ? `Transition: ${d.domain}` : record.id;
    }
    default: return record.id;
  }
}

function getRecords(formNumber: number, store: ReturnType<typeof useStore>): BaseRecord[] {
  switch (formNumber) {
    case 1:  return store.knownIssueDossiers;
    case 2:  return store.gapNarratives;
    case 3:  return store.triageDossiers;
    case 4:  return store.projectProposals;
    case 5:  return store.concurrenceMemos;
    case 6:  return store.resourceAllocations;
    case 7:  return store.stoplightReports;
    case 8:  return store.getRightPlans;
    case 9:  return store.grbCloseOuts;
    case 10: return store.transitionPlans;
    default: return [];
  }
}

export default function FormListPage({ formNumber }: { formNumber: number }) {
  const navigate = useNavigate();
  const store = useStore();
  const meta = FORM_META[formNumber];
  const records = [...getRecords(formNumber, store)].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <>
      <div className="page-header">
        <div>
          <p className="text-muted text-sm" style={{ margin: '0 0 4px' }}>Form {formNumber} — {meta.phase}</p>
          <h1 style={{ margin: 0 }}>{meta.title}</h1>
        </div>
        <button className="btn btn-primary" onClick={() => navigate(`/forms/${formNumber}/new`)}>
          + New {meta.title.split(' ')[0]}
        </button>
      </div>

      <div className="panel">
        {records.length === 0 ? (
          <div className="empty-state">
            <p>No records yet.</p>
            <button className="btn btn-primary" onClick={() => navigate(`/forms/${formNumber}/new`)}>
              Create the first one
            </button>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Record</th>
                <th>Submitted By</th>
                <th>Created</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {records.map(record => (
                <tr key={record.id}>
                  <td><strong>{getLabel(formNumber, record, store)}</strong></td>
                  <td>{record.submittedBy || '—'}</td>
                  <td>{record.createdAt.split('T')[0]}</td>
                  <td><StatusBadge value={record.status} /></td>
                  <td>
                    <button className="btn-link" onClick={() => navigate(`/forms/${formNumber}/${record.id}`)}>
                      View / Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
