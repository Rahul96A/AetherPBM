import React from 'react';
import { Box, List, ListItemButton, ListItemIcon, ListItemText, Typography, Divider } from '@mui/material';
import {
  Dashboard, People, LocalPharmacy, ReceiptLong, Medication, 
  Assignment, Business, Assessment, Science
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import type { UserRole } from '@aether/shared';

interface Props {
  currentRole: UserRole;
}

const ALL_NAV = [
  { path: '/executive', label: 'Executive Command Center', icon: <Dashboard />, roles: ['EXECUTIVE', 'PBM_ANALYST', 'COMPLIANCE_OFFICER'] },
  { path: '/claims', label: 'Claims Adjudication', icon: <ReceiptLong />, roles: ['EXECUTIVE', 'PBM_ANALYST', 'CLINICAL_PHARMACIST', 'COMPLIANCE_OFFICER'] },
  { path: '/members', label: 'Member Management', icon: <People />, roles: ['EXECUTIVE', 'PBM_ANALYST', 'MEMBER', 'CLINICAL_PHARMACIST'] },
  { path: '/formulary', label: 'Formulary & Pricing', icon: <Medication />, roles: ['EXECUTIVE', 'PBM_ANALYST', 'CLINICAL_PHARMACIST'] },
  { path: '/pharmacy-network', label: 'Pharmacy Network', icon: <LocalPharmacy />, roles: ['EXECUTIVE', 'PBM_ANALYST'] },
  { path: '/prior-auth', label: 'Prior Authorization', icon: <Assignment />, roles: ['EXECUTIVE', 'PBM_ANALYST', 'CLINICAL_PHARMACIST', 'PROVIDER'] },
  { path: '/provider', label: 'Provider Portal', icon: <Science />, roles: ['PROVIDER'] },
  { path: '/pharmacy', label: 'Pharmacy Portal', icon: <LocalPharmacy />, roles: ['PHARMACIST'] },
  { path: '/employer', label: 'Employer Portal', icon: <Business />, roles: ['EMPLOYER_ADMIN'] },
  { path: '/reports', label: 'Reports & Exports', icon: <Assessment />, roles: ['EXECUTIVE', 'PBM_ANALYST', 'EMPLOYER_ADMIN', 'COMPLIANCE_OFFICER'] },
];

export default function Sidebar({ currentRole }: Props) {
  const navigate = useNavigate();
  const location = useLocation();

  const visibleNav = ALL_NAV.filter(item => item.roles.includes(currentRole));

  return (
    <Box sx={{ 
      width: 260, 
      flexShrink: 0, 
      borderRight: '1px solid #e2e8f0', 
      bgcolor: '#0f172a', 
      color: '#e2e8f0',
      display: 'flex',
      flexDirection: 'column',
      pt: 1
    }}>
      <Box sx={{ px: 2.5, pt: 2, pb: 2 }}>
        <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600, letterSpacing: 1 }}>
          PLATFORM NAVIGATION
        </Typography>
        <Typography variant="body2" sx={{ color: '#94a3b8', mt: 0.5, fontSize: 12 }}>
          Role-aware • Real-time
        </Typography>
      </Box>

      <List sx={{ px: 1.5, py: 0 }}>
        {visibleNav.map(item => {
          const selected = location.pathname === item.path;
          return (
            <ListItemButton
              key={item.path}
              selected={selected}
              onClick={() => navigate(item.path)}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                color: selected ? '#fff' : '#cbd5e1',
                bgcolor: selected ? '#0f766e' : 'transparent',
                '&:hover': { bgcolor: selected ? '#115e59' : '#1e293b' },
                '&.Mui-selected': { bgcolor: '#0f766e', '&:hover': { bgcolor: '#115e59' } }
              }}
            >
              <ListItemIcon sx={{ color: selected ? '#fff' : '#64748b', minWidth: 36 }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText 
                primary={item.label} 
                primaryTypographyProps={{ fontSize: 13.5, fontWeight: 500 }} 
              />
            </ListItemButton>
          );
        })}
      </List>

      <Box sx={{ flexGrow: 1 }} />

      <Divider sx={{ borderColor: '#334155' }} />

      <Box sx={{ p: 2.5, fontSize: 11, color: '#64748b', lineHeight: 1.5 }}>
        50.2M lives • 4,812 pharmacies<br />
        2.84M claims today • 99.99% SLA<br />
        <strong style={{ color: '#14b8a6' }}>All systems operational</strong>
      </Box>
    </Box>
  );
}
