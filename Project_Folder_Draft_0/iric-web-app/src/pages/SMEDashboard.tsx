import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import StatusBadge from '../components/shared/StatusBadge';

export default function SMEDashboard() {
  const navigate = useNavigate();
  const store = useStore();
  const { currentUser } = store;

  // Filter to this SME's records
  const myDossiers = store.knownIssueDossiers.filter(d => d.smeLead === currentUser.name || d.submittedBy === currentUser.name);
  const myGaps = store.gapNarratives.filter(g => g.submittedBy === currentUser.name);
  const myProposals = store.projectProposals.filter(p => p.submittedBy === currentUser.name);
  const myReports = store.stoplightReports.filter(r => r.submittedBy === currentUser.name);

  // Gap scoring summary for my domain
  const domainDossiers = currentUser.domain
    ? store.knownIssueDossiers.filter(d => d.domain === currentUser.domain)
    : store.knownIssueDossiers;

  const redDossiers = domainDossiers.filter(d => d.horizonNear === 'Red' || d.horizonMid === 'Red' || d.horizonLong === 'Red');
  const yellowDossiers = domainDossiers.filter(d =>
    (d.horizonNear === 'Yellow' || d.horizonMid === 'Yellow' || d.horizonLong === 'Yellow') &&
    !(d.horizonNear === 'Red' || d.horizonMid === 'Red' || d.horizonLong === 'Red')
  );

  return (
    <>
      <div className="page-header">
        <div>
          <h1>SME Workspace</h1>
          <p className="text-muted text-sm" style={{ marginTop: 4 }}>
            {currentUser.domain ? `Domain: ${currentUser.domain}` : 'All Domains'} — {currentUser.name}
          </p>
        </div>
        <div className="action-row">
          <button className="btn btn-primary" onClick={() => navigate('/forms/1')}>+ New Issue Dossier</button>
          <button className="btn btn-danger btn-sm" onClick={() => navigate('/forms/3')}>⚡ Triage Request</button>
        </div>
      </div>

      {/* Gap Scoring Overview */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-title">My Dossiers</div>
          <div className="kpi-value">{myDossiers.length}</div>
          <div className="kpi-subtext">{myDossiers.filter(d => d.status === 'draft').length} draft</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Domain Red Gaps</div>
          <div className="kpi-value" style={{ color: redDossiers.length > 0 ? 'var(--status-red)' : undefined }}>
            {redDossiers.length}
          </div>
          <div className="kpi-subtext">Require immediate attention</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Domain Yellow Gaps</div>
          <div className="kpi-value" style={{ color: yellowDossiers.length > 0 ? '#a16207' : undefined }}>
            {yellowDossiers.length}
          </div>
          <div className="kpi-subtext">Monitor closely</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">My Active Projects</div>
          <div className="kpi-value">{myProposals.filter(p => p.status === 'approved').length}</div>
          <div className="kpi-subtext">{myProposals.filter(p => p.status === 'submitted').length} pending approval</div>
        </div>
      </div>

      <div className="dashboard-layout">
        <div>
          {/* My Known Issue Dossiers */}
          <div className="panel">
            <div className="panel-header">
              My Known Issue Dossiers (Form 1)
              <button className="btn btn-primary btn-sm" onClick={() => navigate('/forms/1')}>+ New</button>
            </div>
            {myDossiers.length === 0 ? (
              <div className="empty-state">No dossiers submitted yet. Start by documenting a known issue.</div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Component / Baseline</th>
                    <th>Near</th>
                    <th>Mid</th>
                    <th>Long</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {myDossiers.map(d => (
                    <tr key={d.id}>
                      <td>
                        <strong>{d.baselineReference || '(Untitled)'}</strong><br />
                        <span className="text-muted text-sm">{d.domain}</span>
                      </td>
                      <td><StatusBadge value={d.horizonNear} /></td>
                      <td><StatusBadge value={d.horizonMid} /></td>
                      <td><StatusBadge value={d.horizonLong} /></td>
                      <td><StatusBadge value={d.status} /></td>
                      <td>
                        <button className="btn-link" onClick={() => navigate(`/forms/1/${d.id}`)}>Edit</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* My Gap Narratives */}
          <div className="panel">
            <div className="panel-header">
              My Gap Narratives (Form 2)
              <button className="btn btn-primary btn-sm" onClick={() => navigate('/forms/2')}>+ New</button>
            </div>
            {myGaps.length === 0 ? (
              <div className="empty-state">No gap narratives. Create one after submitting dossiers.</div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr><th>Gap Driver</th><th>Domain</th><th>Linked Dossiers</th><th>Status</th><th></th></tr>
                </thead>
                <tbody>
                  {myGaps.map(g => (
                    <tr key={g.id}>
                      <td><strong>{g.primaryGapDriver || '(Untitled)'}</strong></td>
                      <td>{g.domain}</td>
                      <td>{g.linkedDossierIds.length}</td>
                      <td><StatusBadge value={g.status} /></td>
                      <td><button className="btn-link" onClick={() => navigate(`/forms/2/${g.id}`)}>Edit</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* My Stoplight Reports */}
          {myReports.length > 0 && (
            <div className="panel">
              <div className="panel-header">
                My Recent Stoplight Reports (Form 7)
                <button className="btn btn-primary btn-sm" onClick={() => navigate('/forms/7')}>+ New</button>
              </div>
              <table className="data-table">
                <thead>
                  <tr><th>Project</th><th>Health</th><th>TRL</th><th>Next Date</th><th></th></tr>
                </thead>
                <tbody>
                  {myReports.slice(0, 5).map(r => {
                    const proj = store.projectProposals.find(p => p.id === r.linkedProjectId);
                    return (
                      <tr key={r.id}>
                        <td><strong>{proj?.projectId ?? r.linkedProjectId}</strong><br /><span className="text-muted text-sm">{proj?.projectTitle}</span></td>
                        <td><StatusBadge value={r.overallHealth} /></td>
                        <td>TRL {r.currentTRL}</td>
                        <td>{r.nextTargetDate || '—'}</td>
                        <td><button className="btn-link" onClick={() => navigate(`/forms/7/${r.id}`)}>View</button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div>
          {/* My Projects */}
          <div className="panel">
            <div className="panel-header">
              My Project Proposals (Form 4)
              <button className="btn btn-primary btn-sm" onClick={() => navigate('/forms/4')}>+ New</button>
            </div>
            {myProposals.length === 0 ? (
              <div className="empty-state">No proposals submitted.</div>
            ) : (
              myProposals.map(p => (
                <div key={p.id} className="alert-item" style={{ borderLeftColor: 'var(--accent-blue)' }}>
                  <div className="alert-title">
                    <span>{p.projectId}: {p.projectTitle}</span>
                    <StatusBadge value={p.status} />
                  </div>
                  <div className="alert-meta">TRL {p.currentTRL} → {p.targetTRL} | ${p.fundingRequest.toLocaleString()}</div>
                  <button className="btn-link" onClick={() => navigate(`/forms/4/${p.id}`)}>Edit Proposal</button>
                </div>
              ))
            )}
          </div>

          {/* Quick links to phase 1 forms */}
          <div className="panel">
            <div className="panel-header">Phase 1 – Fact-Finding</div>
            <p className="text-muted text-sm">
              Start here. Document gaps objectively before any solutioneering.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-outline" onClick={() => navigate('/forms/1')}>📋 Known Issue Dossier (Form 1)</button>
              <button className="btn btn-outline" onClick={() => navigate('/forms/2')}>📊 Gap Narrative (Form 2)</button>
              <button className="btn btn-danger btn-sm" onClick={() => navigate('/forms/3')}>⚡ Triage Flash Dossier (Form 3)</button>
            </div>
          </div>

          {/* Upcoming actions */}
          {myProposals.filter(p => p.status === 'approved').length > 0 && (
            <div className="panel">
              <div className="panel-header">Execution Reminders</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <button className="btn btn-outline" onClick={() => navigate('/forms/7')}>🔦 Submit Stoplight Report</button>
                <button className="btn btn-outline" onClick={() => navigate('/forms/6')}>👥 Resource Allocation Request</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
