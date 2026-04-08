import { useNavigate } from 'react-router-dom';
import { useStore, selectFTEUtilization } from '../store/useStore';
import StatusBadge from '../components/shared/StatusBadge';

export default function CommandCenter() {
  const navigate = useNavigate();
  const store = useStore();
  const fte = selectFTEUtilization(store);

  const activeProjects = store.projectProposals.filter(p => p.status === 'approved');
  const redProjects = activeProjects.filter(p => {
    const latest = store.stoplightReports
      .filter(r => r.linkedProjectId === p.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    return latest?.overallHealth === 'Red';
  });
  const pendingTriage = store.concurrenceMemos.filter(m => m.status === 'submitted' && !m.programOfficeAuthorized);
  const pendingGetRight = store.getRightPlans.filter(p => p.status === 'submitted');
  const upcomingGRB = store.grbCloseOuts.filter(g => g.status === 'submitted');

  // Build stoplight table data
  const stoplightRows = activeProjects.map(p => {
    const latest = store.stoplightReports
      .filter(r => r.linkedProjectId === p.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    const getRight = store.getRightPlans.find(g => g.linkedProjectId === p.id && g.status === 'submitted');
    return { project: p, report: latest ?? null, getRight: getRight ?? null };
  }).sort((a, b) => {
    const order = { Red: 0, Yellow: 1, Green: 2 };
    const aH = a.report?.overallHealth ?? 'Green';
    const bH = b.report?.overallHealth ?? 'Green';
    return (order[aH] ?? 2) - (order[bH] ?? 2);
  });

  // Budget burn: sum funding requests as proxy
  const totalBudget = activeProjects.reduce((s, p) => s + p.fundingRequest, 0);
  const spentProjects = activeProjects.filter(p => {
    const report = store.stoplightReports.filter(r => r.linkedProjectId === p.id)[0];
    return report?.currentTRL >= p.targetTRL - 1;
  });
  const spentBudget = spentProjects.reduce((s, p) => s + p.fundingRequest, 0);
  const burnPct = totalBudget > 0 ? Math.round((spentBudget / totalBudget) * 100) : 42;

  const fteFillClass = (pct: number) =>
    pct > 100 ? 'fill-danger' : pct > 90 ? 'fill-warning' : 'fill-normal';

  return (
    <>
      <div className="page-header">
        <h1>Portfolio Command Center</h1>
        <button className="btn btn-outline" onClick={() => window.print()}>
          Download Portfolio Report (PDF)
        </button>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-title">Active R&amp;D Projects</div>
          <div className="kpi-value">{activeProjects.length}</div>
          <div className="kpi-subtext">{upcomingGRB.length} entering Review phase</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Biennial Budget Burn</div>
          <div className="kpi-value">{burnPct}%</div>
          <div className="kpi-subtext">
            <span className={burnPct < 60 ? 'text-green' : 'text-yellow'}>
              {burnPct < 60 ? 'On Track' : 'Monitor'}
            </span> for Q3
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Pending Triage Approvals</div>
          <div className="kpi-value" style={{ color: pendingTriage.length > 0 ? 'var(--status-red)' : undefined }}>
            {pendingTriage.length}
          </div>
          <div className="kpi-subtext">
            {pendingTriage.length > 0 ? 'Requires Out-of-Cycle Action' : 'No pending triage'}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Projects in "Red"</div>
          <div className="kpi-value" style={{ color: redProjects.length > 0 ? 'var(--status-red)' : 'var(--status-green)' }}>
            {redProjects.length}
          </div>
          <div className="kpi-subtext">
            {redProjects.length > 0 ? 'Culling threshold approaching' : 'All projects healthy'}
          </div>
        </div>
      </div>

      <div className="dashboard-layout">
        <div>
          {/* Executive Action Center */}
          <div className="panel">
            <div className="panel-header">Action Center: Executive Approvals</div>

            {pendingTriage.length === 0 && pendingGetRight.length === 0 && (
              <div className="empty-state">No pending executive actions. All items current.</div>
            )}

            {pendingTriage.map(memo => {
              const dossier = store.triageDossiers.find(t => t.id === memo.linkedTriageDossierId);
              return (
                <div key={memo.id} className="alert-item urgent">
                  <div className="alert-title">
                    <span>🚨 Expedited Triage Request: {dossier?.domain ?? 'Unknown'} — {dossier?.triageTrigger ?? ''}</span>
                    <span className="badge red">Queue Jump Request</span>
                  </div>
                  <div className="alert-meta">
                    Trigger: {dossier?.triageTrigger} | Evidence: {dossier?.primaryEvidenceRef} | Domain: {dossier?.domain}
                  </div>
                  <p className="text-sm" style={{ margin: '0 0 10px' }}>
                    {dossier?.sunsetStrategy?.slice(0, 150)}{(dossier?.sunsetStrategy?.length ?? 0) > 150 ? '…' : ''}
                  </p>
                  <button className="btn btn-danger btn-sm" onClick={() => navigate(`/forms/5/${memo.id}`)}>
                    Review Out-of-Cycle Memo
                  </button>
                </div>
              );
            })}

            {pendingGetRight.map(plan => {
              const proj = store.projectProposals.find(p => p.id === plan.linkedProjectId);
              return (
                <div key={plan.id} className="alert-item warning">
                  <div className="alert-title">
                    <span>⚠️ "Get Right" Plan Submitted: {proj?.projectTitle ?? plan.linkedProjectId}</span>
                    <span className="badge yellow">Intervention Review</span>
                  </div>
                  <div className="alert-meta">
                    Trigger: {plan.rootCauseAnalysis?.slice(0, 80) ?? ''} | SME Lead: {plan.submittedBy}
                  </div>
                  <p className="text-sm" style={{ margin: '0 0 10px' }}>
                    Drop-dead: {plan.dropDeadDate} | Required: {plan.requiredMetric}
                    {plan.additionalFundingRequest > 0 && ` | Funding request: $${plan.additionalFundingRequest.toLocaleString()}`}
                    {plan.additionalFTERequest > 0 && ` | FTE request: ${plan.additionalFTERequest}`}
                  </p>
                  <button className="btn btn-primary btn-sm" onClick={() => navigate(`/forms/8/${plan.id}`)}>
                    Review Action Plan &amp; Culling Threshold
                  </button>
                </div>
              );
            })}
          </div>

          {/* Stoplight Table */}
          <div className="panel">
            <div className="panel-header">
              Execution Stoplight Status
              <button className="btn btn-outline btn-sm">Filter: Active Only</button>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Project Identifier</th>
                  <th>Domain</th>
                  <th>Current TRL</th>
                  <th>Health</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {stoplightRows.length === 0 && (
                  <tr><td colSpan={5} className="empty-state">No active projects.</td></tr>
                )}
                {stoplightRows.map(({ project, report, getRight }) => {
                  const health = report?.overallHealth ?? 'Green';
                  return (
                    <tr key={project.id}>
                      <td><strong>{project.projectId}: {project.projectTitle}</strong></td>
                      <td>{project.domain}</td>
                      <td>TRL {report?.currentTRL ?? project.currentTRL}</td>
                      <td><StatusBadge value={health} /></td>
                      <td>
                        {health === 'Red' && getRight ? (
                          <button className="btn-link red" onClick={() => navigate(`/forms/8/${getRight.id}`)}>
                            Review Get-Right
                          </button>
                        ) : (
                          <button className="btn-link" onClick={() => navigate(`/forms/7?projectId=${project.id}`)}>
                            View Stoplight
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          {/* FTE Utilization */}
          <div className="panel">
            <div className="panel-header">Human Capital Utilization</div>
            <p className="text-muted text-sm" style={{ marginTop: -8 }}>
              Tracking against the 0.4 FTE (16 hrs/wk) maximum for technical oversight.
            </p>

            {([
              ['Antenna SME', fte.antenna],
              ['Signal Processor SME', fte.signalProcessor],
              ['Thermal Modeler', fte.thermalModeler],
              ['CAD Drafter', fte.cadDrafter],
            ] as const).map(([label, data]) => (
              <div className="resource-row" key={label}>
                <div className="resource-labels">
                  <span style={{ color: data.pct > 100 ? 'var(--status-red)' : undefined }}>{label}</span>
                  <span style={{ color: data.pct > 100 ? 'var(--status-red)' : undefined }}>
                    {(data.hrs / 40).toFixed(2)} FTE ({data.pct}%)
                  </span>
                </div>
                <div className="progress-bg">
                  <div
                    className={`progress-fill ${fteFillClass(data.pct)}`}
                    style={{ width: `${Math.min(data.pct, 100)}%` }}
                  />
                </div>
                {data.pct > 100 && (
                  <span className="text-sm text-red">⚠️ Over-allocated</span>
                )}
              </div>
            ))}
          </div>

          {/* Upcoming GRB Gates */}
          <div className="panel">
            <div className="panel-header">Upcoming GRB Gates</div>
            {upcomingGRB.length === 0 && (
              <div className="empty-state">No upcoming GRB gates scheduled.</div>
            )}
            {upcomingGRB.map(grb => {
              const proj = store.projectProposals.find(p => p.id === grb.linkedProjectId);
              return (
                <div key={grb.id} className="alert-item success">
                  <strong>Gap Retirement Board: {proj?.projectId ?? grb.linkedProjectId}</strong><br />
                  <span className="alert-meta">{proj?.projectTitle} | Presenter: {grb.submittedBy}</span><br />
                  <button className="btn-link" onClick={() => navigate(`/forms/9/${grb.id}`)}>
                    Review GRB Close-Out Draft
                  </button>
                </div>
              );
            })}
          </div>

          {/* Quick Actions */}
          <div className="panel">
            <div className="panel-header">Quick Actions</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" onClick={() => navigate('/forms/4')}>+ New Project Proposal</button>
              <button className="btn btn-outline" onClick={() => navigate('/project-funnel')}>View Project Funnel</button>
              <button className="btn btn-outline" onClick={() => navigate('/gap-archives')}>Gap Archives</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
