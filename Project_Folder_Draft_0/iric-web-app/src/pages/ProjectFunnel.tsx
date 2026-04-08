import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import StatusBadge from '../components/shared/StatusBadge';

export default function ProjectFunnel() {
  const navigate = useNavigate();
  const store = useStore();

  const proposals = [...store.projectProposals].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const byStatus = {
    submitted: proposals.filter(p => p.status === 'submitted'),
    approved: proposals.filter(p => p.status === 'approved'),
    draft: proposals.filter(p => p.status === 'draft'),
    closed: proposals.filter(p => p.status === 'closed'),
    culled: proposals.filter(p => p.status === 'culled'),
  };

  return (
    <>
      <div className="page-header">
        <h1>Project Funnel</h1>
        <button className="btn btn-primary" onClick={() => navigate('/forms/4')}>+ New Project Proposal</button>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-title">Pending Review</div>
          <div className="kpi-value" style={{ color: byStatus.submitted.length > 0 ? 'var(--accent-blue)' : undefined }}>
            {byStatus.submitted.length}
          </div>
          <div className="kpi-subtext">Awaiting Program Office concurrence</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Active Execution</div>
          <div className="kpi-value">{byStatus.approved.length}</div>
          <div className="kpi-subtext">Funded and executing</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Drafts</div>
          <div className="kpi-value">{byStatus.draft.length}</div>
          <div className="kpi-subtext">In preparation</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Total Budget</div>
          <div className="kpi-value" style={{ fontSize: '1.4rem' }}>
            ${(byStatus.approved.reduce((s, p) => s + p.fundingRequest, 0) / 1000).toFixed(0)}k
          </div>
          <div className="kpi-subtext">Across active projects</div>
        </div>
      </div>

      {byStatus.submitted.length > 0 && (
        <div className="panel">
          <div className="panel-header">Pending Program Office Review</div>
          <table className="data-table">
            <thead>
              <tr><th>Project</th><th>Domain</th><th>TRL</th><th>Funding</th><th>Gap Reference</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {byStatus.submitted.map(p => {
                const gap = store.gapNarratives.find(g => g.id === p.linkedGapNarrativeId);
                return (
                  <tr key={p.id}>
                    <td><strong>{p.projectId}: {p.projectTitle}</strong><br /><span className="text-muted text-sm">{p.submittedBy}</span></td>
                    <td>{p.domain}</td>
                    <td>TRL {p.currentTRL} → {p.targetTRL}</td>
                    <td>${p.fundingRequest.toLocaleString()}</td>
                    <td>{gap ? gap.primaryGapDriver : <span className="text-muted">None linked</span>}</td>
                    <td className="action-row">
                      <button className="btn-link" onClick={() => navigate(`/forms/4/${p.id}`)}>Review</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="panel">
        <div className="panel-header">Active Projects</div>
        {byStatus.approved.length === 0 ? (
          <div className="empty-state">No active projects.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr><th>Project</th><th>Domain</th><th>TRL Progress</th><th>Funding</th><th>Health</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {byStatus.approved.map(p => {
                const latest = store.stoplightReports
                  .filter(r => r.linkedProjectId === p.id)
                  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
                return (
                  <tr key={p.id}>
                    <td>
                      <strong>{p.projectId}: {p.projectTitle}</strong><br />
                      <span className="text-muted text-sm">{p.submittedBy}</span>
                    </td>
                    <td>{p.domain}</td>
                    <td>TRL {latest?.currentTRL ?? p.currentTRL} / {p.targetTRL}</td>
                    <td>${p.fundingRequest.toLocaleString()}</td>
                    <td>{latest ? <StatusBadge value={latest.overallHealth} /> : <span className="text-muted text-sm">No report</span>}</td>
                    <td className="action-row">
                      <button className="btn-link" onClick={() => navigate(`/forms/4/${p.id}`)}>View</button>
                      <button className="btn-link" onClick={() => navigate(`/forms/7?projectId=${p.id}`)}>Stoplight</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {byStatus.draft.length > 0 && (
        <div className="panel">
          <div className="panel-header">Drafts in Preparation</div>
          <table className="data-table">
            <thead>
              <tr><th>Project</th><th>Domain</th><th>Funding Request</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {byStatus.draft.map(p => (
                <tr key={p.id}>
                  <td><strong>{p.projectId || '(No ID)'}: {p.projectTitle || '(Untitled)'}</strong></td>
                  <td>{p.domain}</td>
                  <td>${p.fundingRequest.toLocaleString()}</td>
                  <td><button className="btn-link" onClick={() => navigate(`/forms/4/${p.id}`)}>Continue Editing</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
