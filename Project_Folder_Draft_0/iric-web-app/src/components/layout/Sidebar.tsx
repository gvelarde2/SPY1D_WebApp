import { NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../../store/useStore';

export default function Sidebar() {
  const { currentRole, currentUser, setRole } = useStore();
  const navigate = useNavigate();

  const handleRoleSwitch = (role: 'sme' | 'portfolio_manager') => {
    setRole(role);
    navigate(role === 'portfolio_manager' ? '/command-center' : '/sme');
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">IRIC System</div>

      {currentRole === 'portfolio_manager' ? (
        <>
          <div className="sidebar-nav-group">Command</div>
          <NavLink to="/command-center" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            Command Center
          </NavLink>
          <NavLink to="/project-funnel" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            Project Funnel
          </NavLink>
          <NavLink to="/gap-archives" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            Gap Archives
          </NavLink>

          <div className="sidebar-nav-group">Phase 1 – Fact-Finding</div>
          <NavLink to="/forms/1" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            1. Known Issue Dossier
          </NavLink>
          <NavLink to="/forms/2" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            2. Gap Narrative
          </NavLink>
          <NavLink to="/forms/3" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            3. Triage Flash Dossier
          </NavLink>

          <div className="sidebar-nav-group">Phase 2 – Proposals</div>
          <NavLink to="/forms/4" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            4. Project Proposal
          </NavLink>
          <NavLink to="/forms/5" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            5. Concurrence Memo
          </NavLink>

          <div className="sidebar-nav-group">Phase 3 – Execution</div>
          <NavLink to="/forms/6" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            6. Resource Allocation
          </NavLink>
          <NavLink to="/forms/7" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            7. Stoplight Report
          </NavLink>
          <NavLink to="/forms/8" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            8. Get Right Plan
          </NavLink>

          <div className="sidebar-nav-group">Phase 4 – Closure</div>
          <NavLink to="/forms/9" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            9. GRB Close-Out
          </NavLink>
          <NavLink to="/forms/10" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            10. Triage Sunset Plan
          </NavLink>
        </>
      ) : (
        <>
          <div className="sidebar-nav-group">My Workspace</div>
          <NavLink to="/sme" end className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            SME Dashboard
          </NavLink>

          <div className="sidebar-nav-group">Phase 1 – Fact-Finding</div>
          <NavLink to="/forms/1" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            1. Known Issue Dossier
          </NavLink>
          <NavLink to="/forms/2" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            2. Gap Narrative
          </NavLink>
          <NavLink to="/forms/3" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            3. Triage Flash Dossier
          </NavLink>

          <div className="sidebar-nav-group">Phase 2 – Proposals</div>
          <NavLink to="/forms/4" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            4. Project Proposal
          </NavLink>
          <NavLink to="/forms/5" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            5. Concurrence Memo
          </NavLink>

          <div className="sidebar-nav-group">Phase 3 – Execution</div>
          <NavLink to="/forms/6" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            6. Resource Allocation
          </NavLink>
          <NavLink to="/forms/7" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            7. Stoplight Report
          </NavLink>
          <NavLink to="/forms/8" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            8. Get Right Plan
          </NavLink>

          <div className="sidebar-nav-group">Phase 4 – Closure</div>
          <NavLink to="/forms/9" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            9. GRB Close-Out
          </NavLink>
          <NavLink to="/forms/10" className={({ isActive }) => 'sidebar-nav-link' + (isActive ? ' active' : '')}>
            10. Triage Sunset Plan
          </NavLink>
        </>
      )}

      <div className="sidebar-user">
        <strong>{currentUser.name}</strong>
        {currentRole === 'portfolio_manager' ? (
          <>
            <span>Sustainment Portfolio Manager</span>
            <span>Kratos Management Level</span>
          </>
        ) : (
          <>
            <span>Subject Matter Expert</span>
            {currentUser.domain && <span>Domain: {currentUser.domain}</span>}
          </>
        )}
        <div className="role-toggle">
          <button
            className={'role-btn' + (currentRole === 'portfolio_manager' ? ' active' : '')}
            onClick={() => handleRoleSwitch('portfolio_manager')}
          >
            Portfolio Mgr
          </button>
          <button
            className={'role-btn' + (currentRole === 'sme' ? ' active' : '')}
            onClick={() => handleRoleSwitch('sme')}
          >
            SME
          </button>
        </div>
      </div>
    </div>
  );
}
