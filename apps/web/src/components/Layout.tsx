import React from 'react';
import {
  AppBar, Toolbar, Typography, Box, IconButton, Menu, MenuItem,
  Avatar, Chip, Button, Tooltip, Divider, ListItemIcon
} from '@mui/material';
import {
  Menu as MenuIcon,
  AccountCircle,
  DarkMode,
  LightMode,
  Logout,
  Business,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setRole, toggleDarkMode } from '../store';
import type { RootState } from '../store';
import type { UserRole } from '@aether/shared';
import Sidebar from './Sidebar';

const ROLES: { value: UserRole; label: string; color: string }[] = [
  { value: 'EXECUTIVE', label: 'Executive', color: '#0f766e' },
  { value: 'PBM_ANALYST', label: 'PBM Analyst', color: '#1e40af' },
  { value: 'CLINICAL_PHARMACIST', label: 'Clinical Pharmacist', color: '#059669' },
  { value: 'MEMBER', label: 'Member', color: '#7c3aed' },
  { value: 'PROVIDER', label: 'Provider (MD)', color: '#b45309' },
  { value: 'PHARMACIST', label: 'Pharmacist', color: '#0891b2' },
  { value: 'EMPLOYER_ADMIN', label: 'Employer Admin', color: '#4338ca' },
  { value: 'COMPLIANCE_OFFICER', label: 'Compliance', color: '#9f1239' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { currentRole, currentUser, notifications, darkMode } = useSelector((s: RootState) => s.app);

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [roleAnchor, setRoleAnchor] = React.useState<null | HTMLElement>(null);

  const currentRoleInfo = ROLES.find(r => r.value === currentRole)!;

  const handleRoleChange = (role: UserRole) => {
    dispatch(setRole(role));
    setRoleAnchor(null);

    // Smart navigation based on role
    if (role === 'EXECUTIVE' || role === 'PBM_ANALYST' || role === 'COMPLIANCE_OFFICER') {
      navigate('/executive');
    } else if (role === 'MEMBER') {
      navigate('/members');
    } else if (role === 'PROVIDER') {
      navigate('/provider');
    } else if (role === 'PHARMACIST') {
      navigate('/pharmacy');
    } else if (role === 'EMPLOYER_ADMIN') {
      navigate('/employer');
    } else {
      navigate('/claims');
    }
  };

  return (
    <Box sx={{ display: 'flex', width: '100%' }}>
      <Sidebar currentRole={currentRole} />

      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Top Enterprise Navigation Bar */}
        <AppBar 
          position="sticky" 
          elevation={0} 
          sx={{ 
            bgcolor: darkMode ? '#0f172a' : '#ffffff', 
            borderBottom: '1px solid #e2e8f0',
            color: darkMode ? '#f1f5f9' : '#0f172a'
          }}
        >
          <Toolbar sx={{ minHeight: 64, px: 3, gap: 2 }}>
            <Typography 
              variant="h6" 
              sx={{ 
                fontWeight: 800, 
                letterSpacing: '-0.5px',
                color: '#0f766e',
                mr: 1.5
              }}
            >
              AETHERPBM
            </Typography>
            <Chip 
              label="v1.0 • Production" 
              size="small" 
              sx={{ 
                bgcolor: '#ecfdf5', 
                color: '#0f766e', 
                fontWeight: 700, 
                fontSize: '10px',
                height: 20
              }} 
            />

            <Box sx={{ flexGrow: 1 }} />

            {/* Tenant Selector */}
            <Tooltip title="Current Tenant">
              <Chip 
                icon={<Business fontSize="small" />} 
                label="Aether National PBM • 12.4M Members" 
                variant="outlined" 
                sx={{ mr: 1.5, fontWeight: 500 }} 
              />
            </Tooltip>

            {/* Role Switcher — Extremely Powerful for Demos */}
            <Button
              onClick={(e) => setRoleAnchor(e.currentTarget)}
              variant="outlined"
              size="small"
              startIcon={<AccountCircle />}
              sx={{ 
                textTransform: 'none', 
                fontWeight: 600, 
                borderColor: currentRoleInfo.color,
                color: currentRoleInfo.color,
                px: 1.5
              }}
            >
              {currentRoleInfo.label}
            </Button>
            <Menu
              anchorEl={roleAnchor}
              open={Boolean(roleAnchor)}
              onClose={() => setRoleAnchor(null)}
            >
              {ROLES.map(role => (
                <MenuItem 
                  key={role.value} 
                  onClick={() => handleRoleChange(role.value)}
                  selected={role.value === currentRole}
                >
                  <ListItemIcon>
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: role.color }} />
                  </ListItemIcon>
                  {role.label}
                </MenuItem>
              ))}
              <Divider />
              <MenuItem disabled>
                <Typography variant="caption" color="text.secondary">
                  Switch roles to explore all portals instantly
                </Typography>
              </MenuItem>
            </Menu>

            {/* Dark Mode Toggle */}
            <IconButton onClick={() => dispatch(toggleDarkMode())} color="inherit">
              {darkMode ? <LightMode /> : <DarkMode />}
            </IconButton>

            {/* Notifications */}
            <Tooltip title={`${notifications.length} notifications`}>
              <IconButton color="inherit">
                <Box sx={{ position: 'relative' }}>
                  🔔
                  {notifications.length > 0 && (
                    <Box sx={{ position: 'absolute', top: -2, right: -2, width: 8, height: 8, bgcolor: '#ef4444', borderRadius: '50%' }} />
                  )}
                </Box>
              </IconButton>
            </Tooltip>

            {/* User Menu */}
            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
              <Avatar sx={{ width: 32, height: 32, bgcolor: '#0f766e', fontSize: 14 }}>
                {currentUser.name.split(' ').map((n: string) => n[0] || '').join('')}
              </Avatar>
            </IconButton>
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
              <MenuItem disabled>
                <Box>
                  <div style={{ fontWeight: 600 }}>{currentUser.name}</div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>{currentUser.email}</div>
                </Box>
              </MenuItem>
              <Divider />
              <MenuItem onClick={() => setAnchorEl(null)}>
                <ListItemIcon><Logout fontSize="small" /></ListItemIcon>
                Sign out
              </MenuItem>
            </Menu>
          </Toolbar>
        </AppBar>

        {/* Main Content Area */}
        <Box component="main" sx={{ flexGrow: 1, p: 3, pb: 6, maxWidth: '100%', overflow: 'auto' }}>
          {children}
        </Box>

        {/* Footer */}
        <Box sx={{ px: 3, py: 1.5, borderTop: '1px solid #e2e8f0', bgcolor: darkMode ? '#0f172a' : '#fff', color: 'text.secondary' }}>
          <Typography variant="caption">
            AetherPBM Enterprise Platform • HIPAA • HITRUST • SOC 2 • 99.99% Uptime • Processing 2.8M claims today
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
