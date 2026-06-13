import React from 'react';
import { Card, CardContent, Typography, Grid, Box, Chip, Button } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';

const members = [
  { id: 'm1', memberId: 'AET-4829102', name: 'Maria Gonzalez', dob: '1972-04-12', status: 'ACTIVE', plan: 'PPO Gold', oop: 1240, deductible: 420 },
  { id: 'm2', memberId: 'AET-2910348', name: 'David Chen', dob: '1968-11-03', status: 'ACTIVE', plan: 'PPO Silver', oop: 890, deductible: 1250 },
];

const columns: GridColDef[] = [
  { field: 'memberId', headerName: 'Member ID', flex: 1 },
  { field: 'name', headerName: 'Name', flex: 1.4 },
  { field: 'plan', headerName: 'Plan', width: 140 },
  { field: 'status', headerName: 'Eligibility', renderCell: (p: any) => <Chip label={p.value} className="status-approved" size="small" /> },
  { field: 'oop', headerName: 'Current OOP', valueFormatter: (p: any) => `$${p.value}` },
  { field: 'deductible', headerName: 'Ded. Met', valueFormatter: (p: any) => `$${p.value}` },
];

export default function MemberManagement() {
  return (
    <Box>
      <Typography variant="h4" fontWeight={800} mb={3}>Member 360°</Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <DataGrid rows={members} columns={columns} hideFooter sx={{ border: 'none' }} />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6">Digital Member ID Card (Demo)</Typography>
              <Box className="member-card" sx={{ p: 3, mt: 2, color: 'white' }}>
                <Box sx={{ fontSize: 11, opacity: 0.7 }}>AETHER NATIONAL PBM</Box>
                <Box sx={{ fontSize: 22, fontWeight: 700, mt: 2 }}>MARIA GONZALEZ</Box>
                <Box sx={{ mt: 1.5, display: 'flex', gap: 4 }}>
                  <div>
                    <div style={{ fontSize: 10, opacity: 0.6 }}>MEMBER ID</div>
                    <div style={{ fontWeight: 600 }}>AET-4829102</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 10, opacity: 0.6 }}>GROUP</div>
                    <div style={{ fontWeight: 600 }}>PPO-2026-GOLD</div>
                  </div>
                </Box>
                <Box sx={{ mt: 3, fontSize: 11 }}>RxBIN: 004336 • RxPCN: AET • RxGRP: 88421</Box>
              </Box>
              <Button fullWidth sx={{ mt: 2 }} variant="outlined">Download PDF / Add to Apple Wallet</Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
