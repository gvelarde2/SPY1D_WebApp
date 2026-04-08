import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import CommandCenter from './pages/CommandCenter';
import SMEDashboard from './pages/SMEDashboard';
import ProjectFunnel from './pages/ProjectFunnel';
import GapArchives from './pages/GapArchives';
import Form1_KnownIssueDossier from './pages/forms/Form1_KnownIssueDossier';
import Form2_GapNarrative from './pages/forms/Form2_GapNarrative';
import Form3_TriageDossier from './pages/forms/Form3_TriageDossier';
import Form4_ProjectProposal from './pages/forms/Form4_ProjectProposal';
import Form5_ConcurrenceMemo from './pages/forms/Form5_ConcurrenceMemo';
import Form6_ResourceAllocation from './pages/forms/Form6_ResourceAllocation';
import Form7_StoplightReport from './pages/forms/Form7_StoplightReport';
import Form8_GetRightPlan from './pages/forms/Form8_GetRightPlan';
import Form9_GRBCloseOut from './pages/forms/Form9_GRBCloseOut';
import Form10_TransitionPlan from './pages/forms/Form10_TransitionPlan';

// Form list page: shows all records of that form type
import FormListPage from './pages/FormListPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/command-center" replace />} />
          <Route path="/command-center" element={<CommandCenter />} />
          <Route path="/sme" element={<SMEDashboard />} />
          <Route path="/project-funnel" element={<ProjectFunnel />} />
          <Route path="/gap-archives" element={<GapArchives />} />

          {/* Form routes: /forms/N → list/new, /forms/N/:id → edit */}
          <Route path="/forms/1" element={<FormListPage formNumber={1} />} />
          <Route path="/forms/1/new" element={<Form1_KnownIssueDossier />} />
          <Route path="/forms/1/:id" element={<Form1_KnownIssueDossier />} />

          <Route path="/forms/2" element={<FormListPage formNumber={2} />} />
          <Route path="/forms/2/new" element={<Form2_GapNarrative />} />
          <Route path="/forms/2/:id" element={<Form2_GapNarrative />} />

          <Route path="/forms/3" element={<FormListPage formNumber={3} />} />
          <Route path="/forms/3/new" element={<Form3_TriageDossier />} />
          <Route path="/forms/3/:id" element={<Form3_TriageDossier />} />

          <Route path="/forms/4" element={<FormListPage formNumber={4} />} />
          <Route path="/forms/4/new" element={<Form4_ProjectProposal />} />
          <Route path="/forms/4/:id" element={<Form4_ProjectProposal />} />

          <Route path="/forms/5" element={<FormListPage formNumber={5} />} />
          <Route path="/forms/5/new" element={<Form5_ConcurrenceMemo />} />
          <Route path="/forms/5/:id" element={<Form5_ConcurrenceMemo />} />

          <Route path="/forms/6" element={<FormListPage formNumber={6} />} />
          <Route path="/forms/6/new" element={<Form6_ResourceAllocation />} />
          <Route path="/forms/6/:id" element={<Form6_ResourceAllocation />} />

          <Route path="/forms/7" element={<FormListPage formNumber={7} />} />
          <Route path="/forms/7/new" element={<Form7_StoplightReport />} />
          <Route path="/forms/7/:id" element={<Form7_StoplightReport />} />

          <Route path="/forms/8" element={<FormListPage formNumber={8} />} />
          <Route path="/forms/8/new" element={<Form8_GetRightPlan />} />
          <Route path="/forms/8/:id" element={<Form8_GetRightPlan />} />

          <Route path="/forms/9" element={<FormListPage formNumber={9} />} />
          <Route path="/forms/9/new" element={<Form9_GRBCloseOut />} />
          <Route path="/forms/9/:id" element={<Form9_GRBCloseOut />} />

          <Route path="/forms/10" element={<FormListPage formNumber={10} />} />
          <Route path="/forms/10/new" element={<Form10_TransitionPlan />} />
          <Route path="/forms/10/:id" element={<Form10_TransitionPlan />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
