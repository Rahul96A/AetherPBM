import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box, useTheme } from '@mui/material';
import Layout from './components/Layout';
import ExecutiveCommandCenter from './pages/ExecutiveCommandCenter';
import ClaimsAdjudication from './pages/ClaimsAdjudication';
import MemberManagement from './pages/MemberManagement';
import FormularyManagement from './pages/FormularyManagement';
import PharmacyNetwork from './pages/PharmacyNetwork';
import PriorAuthWorkbench from './pages/PriorAuthWorkbench';
import AIAssistantPanel from './components/AIAssistantPanel';
import ProviderPortal from './pages/ProviderPortal';
import PharmacyPortal from './pages/PharmacyPortal';
import EmployerPortal from './pages/EmployerPortal';
import ReportsCenter from './pages/ReportsCenter';
import { useSelector } from 'react-redux';
import type { RootState } from './store';

function App() {
  const currentRole = useSelector((state: RootState) => state.app.currentRole);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/executive" replace />} />
          <Route path="/executive" element={<ExecutiveCommandCenter />} />
          <Route path="/claims" element={<ClaimsAdjudication />} />
          <Route path="/members" element={<MemberManagement />} />
          <Route path="/formulary" element={<FormularyManagement />} />
          <Route path="/pharmacy-network" element={<PharmacyNetwork />} />
          <Route path="/prior-auth" element={<PriorAuthWorkbench />} />
          <Route path="/provider" element={<ProviderPortal />} />
          <Route path="/pharmacy" element={<PharmacyPortal />} />
          <Route path="/employer" element={<EmployerPortal />} />
          <Route path="/reports" element={<ReportsCenter />} />
        </Routes>
      </Layout>

      {/* Global Floating AI Assistant — Available in every portal */}
      <AIAssistantPanel />
    </Box>
  );
}

export default App;
