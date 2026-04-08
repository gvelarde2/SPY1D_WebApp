import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import StatusBadge from '../components/shared/StatusBadge';

export default function GapArchives() {
  const navigate = useNavigate();
  const store = useStore();

  const allDossiers = store.knownIssueDossiers;
  const closedProjects = store.projectProposals.filter(p => p.status === 'closed' || p.status === 'culled');
  const grbReports = store.grbCloseOuts;

  return (
    <>
      <div className="page-header">
        <h1>Gap Archives</h1>
        <button className="btn btn-outline" onClick={() => navigate('/forms/1')}>+ New Dossier</button>
      </div>

      {/* Summary */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-title">Total Dossiers</div>
          <div className="kpi-value">{allDossiers.length}</div>
          <div className="kpi-subtext">{allDossiers.filter(d => d.status === 'approved').length} approved</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Gap Narratives</div>
          <div className="kpi-value">{store.gapNarratives.length}</div>
          <div className="kpi-subtext">{store.gapNarratives.filter(g => g.status === 'submitted').length} in funnel</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Closed / Retired</div>
          <div className="kpi-value" style={{ color: 'var(--status-green)' }}>{closedProjects.length}</div>
          <div className="kpi-subtext">Projects completed or culled</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Triage Events</div>
          <div className="kpi-value">{store.triageDossiers.length}</div>
          <div className="kpi-subtext">{store.triageDossiers.filter(t => t.status === 'closed').length} closed out</div>
        </div>
      </div>

      {/* GRB Close-Out Reports */}
      <div className="panel">
        <div className="panel-header">
          GRB Close-Out Reports (Form 9)
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/forms/9')}>+ New GRB Report</button>
        </div>
        {grbReports.length === 0 ? (
          <div className="empty-state">No GRB close-out reports yet.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr><th>Project</th><th>Final TRL</th><th>Targets Met</th><th>Matrix Outcome</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {grbReports.map(grb => {
                const proj = store.projectProposals.find(p => p.id === grb.linkedProjectId);
                return (
                  <tr key={grb.id}>
                    <td><strong>{proj?.projectId ?? grb.linkedProjectId}</strong><br /><span className="text-muted text-sm">{proj?.projectTitle}</span></td>
                    <td>TRL {grb.finalTRL}</td>
                    <td><span className={grb.targetsMet === 'YES' ? 'text-green' : grb.targetsMet === 'PARTIAL' ? 'text-yellow' : 'text-red'}>{grb.targetsMet}</span></td>
                    <td>
                      <span className={grb.matrixRescoring === 'Retired' ? 'text-green' : grb.matrixRescoring === 'Partial' ? 'text-yellow' : 'text-red'}>
                        {grb.matrixRescoring === 'Retired' ? '✓ Retired (GREEN)' : grb.matrixRescoring === 'Partial' ? '⚠ Partial (YELLOW)' : '✗ Failed (RED)'}
                      </span>
                    </td>
                    <td><StatusBadge value={grb.status} /></td>
                    <td><button className="btn-link" onClick={() => navigate(`/forms/9/${grb.id}`)}>View</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* All Known Issue Dossiers */}
      <div className="panel">
        <div className="panel-header">
          Known Issue Dossier Archive (Form 1)
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/forms/1')}>+ New</button>
        </div>
        {allDossiers.length === 0 ? (
          <div className="empty-state">No dossiers on file.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr><th>Component / Baseline</th><th>Domain</th><th>SME Lead</th><th>Near</th><th>Mid</th><th>Long</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {allDossiers.map(d => (
                <tr key={d.id}>
                  <td><strong>{d.baselineReference || '(Untitled)'}</strong></td>
                  <td>{d.domain}</td>
                  <td>{d.smeLead}</td>
                  <td><StatusBadge value={d.horizonNear} /></td>
                  <td><StatusBadge value={d.horizonMid} /></td>
                  <td><StatusBadge value={d.horizonLong} /></td>
                  <td><StatusBadge value={d.status} /></td>
                  <td><button className="btn-link" onClick={() => navigate(`/forms/1/${d.id}`)}>View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Triage history */}
      {store.triageDossiers.length > 0 && (
        <div className="panel">
          <div className="panel-header">Triage Event History (Forms 3, 5, 10)</div>
          <table className="data-table">
            <thead>
              <tr><th>Domain</th><th>Trigger</th><th>Zero Day</th><th>Status</th><th>Concurrence</th><th>Transition</th></tr>
            </thead>
            <tbody>
              {store.triageDossiers.map(t => {
                const memo = store.concurrenceMemos.find(m => m.linkedTriageDossierId === t.id);
                const transition = store.transitionPlans.find(p => p.linkedTriageDossierId === t.id);
                return (
                  <tr key={t.id}>
                    <td>{t.domain}</td>
                    <td>{t.triageTrigger}</td>
                    <td>{t.zeroDayDate}</td>
                    <td><StatusBadge value={t.status} /></td>
                    <td>
                      {memo
                        ? <button className="btn-link" onClick={() => navigate(`/forms/5/${memo.id}`)}>View Memo</button>
                        : <button className="btn-link" onClick={() => navigate(`/forms/5`)}>+ Memo</button>
                      }
                    </td>
                    <td>
                      {transition
                        ? <button className="btn-link" onClick={() => navigate(`/forms/10/${transition.id}`)}>View Plan</button>
                        : <button className="btn-link" onClick={() => navigate(`/forms/10`)}>+ Transition</button>
                      }
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
