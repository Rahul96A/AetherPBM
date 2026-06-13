import React, { useState } from 'react';
import { Card, CardContent, Typography, Grid, Box, Chip, TextField, Button } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import toast from 'react-hot-toast';

const drugs = [
  { id: 'd1', ndc: '00003000001', name: 'Eliquis 5mg', tier: 'PREFERRED_BRAND', copay: 45, pa: false, alternatives: 3 },
  { id: 'd2', ndc: '00074600002', name: 'Humira Pen 40mg', tier: 'SPECIALTY', copay: 125, pa: true, alternatives: 2 },
  { id: 'd3', ndc: '00069100001', name: 'Atorvastatin 40mg', tier: 'GENERIC', copay: 10, pa: false, alternatives: 0 },
  { id: 'd4', ndc: '00003100045', name: 'Xarelto 20mg', tier: 'NON_PREFERRED', copay: 85, pa: true, alternatives: 1 },
];

const columns: GridColDef[] = [
  { field: 'name', headerName: 'Drug', flex: 2.2 },
  { field: 'ndc', headerName: 'NDC', width: 130 },
  { 
    field: 'tier', 
    headerName: 'Tier', 
    width: 160,
    renderCell: (p: any) => <Chip label={p.value.replace('_', ' ')} className={`tier-${p.value}`} />
  },
  { field: 'copay', headerName: 'Copay', width: 90, valueFormatter: (p: any) => `$${p.value}` },
  { field: 'pa', headerName: 'PA Required', width: 120, renderCell: (p: any) => p.value ? 'Yes' : 'No' },
  { field: 'alternatives', headerName: 'Alternatives', width: 120 },
];

export default function FormularyManagement() {
  const [search, setSearch] = useState('');

  const filtered = drugs.filter(d => 
    d.name.toLowerCase().includes(search.toLowerCase()) || 
    d.ndc.includes(search)
  );

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>Formulary &amp; Clinical Rules</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Formulary version 2026.3 • Effective June 1, 2026 • 19,482 drugs</Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              <Typography variant="h6">Pricing Engine Demo</Typography>
              <TextField label="Search drug or NDC" value={search} onChange={e => setSearch(e.target.value)} fullWidth sx={{ my: 2 }} />
              <Box sx={{ height: 380 }}>
                <DataGrid rows={filtered} columns={columns} hideFooter />
              </Box>
              <Button fullWidth sx={{ mt: 2 }} onClick={() => toast('Versioned formulary published. All pricing services updated.')}>
                Publish New Formulary Version
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Clinical Rules Engine (sample)</Typography>
              <Box sx={{ fontSize: 13.5, lineHeight: 1.65 }}>
                • Step therapy: Humira → Must try two preferred biosimilars first (enforced)<br />
                • Quantity limit: Opioids 7-day initial fill for acute pain (hard edit)<br />
                • Age edit: Certain stimulants not covered under 6 or over 65 without PA<br />
                • Therapeutic interchange: 84% automatic generic substitution rate achieved<br />
                • AI recommendation: 3,291 members eligible for cost-effective biosimilar switch this month
              </Box>
              <Button sx={{ mt: 2.5 }} variant="outlined" onClick={() => toast.success('Clinical criteria editor opened (production feature)')}>
                Open Clinical Criteria Authoring Workbench
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
