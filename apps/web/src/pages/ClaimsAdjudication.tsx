import React, { useState } from 'react';
import {
  Card, CardContent, Typography, Grid, Button, TextField, Box, Chip, 
  Alert, Divider, LinearProgress
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { adjudicateClaim, calculatePricing, type Claim, type AdjudicationInput } from '@aether/shared';
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import Papa from 'papaparse';
import { useEffect } from 'react';
import { io } from 'socket.io-client';

// Rich demo data
const demoClaims: any[] = [
  {
    id: 'demo-1',
    claimNumber: 'CLM-993821',
    memberId: 'm-48291',
    memberName: 'Maria Gonzalez',
    pharmacyId: 'ph-102',
    pharmacyName: 'CVS #4821 Miami',
    drugId: 'd-8841',
    drugName: 'Eliquis 5mg',
    ndc: '00003000001',
    dateOfService: '2026-06-12',
    quantity: 60,
    daysSupply: 30,
    billedAmount: 684.00,
  },
  {
    id: 'demo-2',
    claimNumber: 'CLM-993847',
    memberId: 'm-29103',
    memberName: 'David Chen',
    pharmacyId: 'ph-221',
    pharmacyName: 'Optum Specialty Mail',
    drugId: 'd-1294',
    drugName: 'Humira (Adalimumab)',
    ndc: '00074600002',
    dateOfService: '2026-06-12',
    quantity: 2,
    daysSupply: 28,
    billedAmount: 8420.00,
  },
];

const mockMember = { id: 'm-48291', eligibilityStatus: 'ACTIVE' as const, firstName: 'Maria', lastName: 'Gonzalez' };
const mockBenefits = { memberId: 'm-48291', planId: 'PPO-2026', currentDeductible: 420, deductible: 1500, currentOop: 890, oopMax: 4500, phase: 'INITIAL' as const };
const mockFormulary = { drugId: 'd-8841', tier: 'PREFERRED_BRAND' as const, copay: 45, priorAuthRequired: false, preferredAlternatives: [] };
const mockPharmacy = { id: 'ph-102', performanceScore: 94.2 };
const mockDrug = { id: 'd-8841', name: 'Eliquis 5mg', isSpecialty: false, isBrand: true };

const columns: GridColDef[] = [
  { field: 'claimNumber', headerName: 'Claim ID', flex: 1, minWidth: 130 },
  { field: 'memberName', headerName: 'Member', flex: 1.2 },
  { field: 'drugName', headerName: 'Drug', flex: 1.6 },
  { field: 'billedAmount', headerName: 'Billed', type: 'number', valueFormatter: (p: any) => `$${Number(p.value).toFixed(2)}` },
  { field: 'status', headerName: 'Status', renderCell: (p: any) => <Chip label={p.value} className={`status-${String(p.value).toLowerCase()}`} size="small" /> },
  { field: 'planPaid', headerName: 'Plan Paid', valueFormatter: (p: any) => `$${Number(p.value || 0).toFixed(2)}` },
  { field: 'memberPaid', headerName: 'Member Cost', valueFormatter: (p: any) => `$${Number(p.value || 0).toFixed(2)}` },
  { field: 'fraudScore', headerName: 'Risk Score', renderCell: (p: any) => `${p.value || '—'}` },
];

export default function ClaimsAdjudication() {
  const [claims, setClaims] = useState<any[]>(demoClaims.map(c => ({ ...c, status: 'PROCESSING' })));
  const [selected, setSelected] = useState<any>(null);
  const [result, setResult] = useState<any>(null);
  const [processing, setProcessing] = useState(false);

  // Connect to live WebSocket feed
  useEffect(() => {
    const socket = io('http://localhost:4000/live');
    socket.on('claim:live', (p: any) => {
      setClaims(prev => [p, ...prev].slice(0, 20));
    });
    socket.on('claim:adjudicated', (p: any) => {
      setClaims(prev => [p, ...prev].slice(0, 20));
      toast.success(`Live: ${p.claimNumber} processed`);
    });
    return () => { socket.disconnect(); };
  }, []);

  const runAdjudication = (baseClaim: any) => {
    setProcessing(true);
    setSelected(baseClaim);
    setResult(null);

    setTimeout(() => {
      const input: AdjudicationInput = {
        claim: baseClaim,
        member: mockMember as any,
        benefits: mockBenefits,
        formularyEntry: mockFormulary,
        pharmacy: mockPharmacy as any,
        drug: mockDrug as any,
        contractRate: 0.18,
      };

      const adjudication = adjudicateClaim(input);

      const enriched = {
        ...baseClaim,
        status: adjudication.status,
        planPaid: adjudication.pricing.planPaid,
        memberPaid: adjudication.pricing.memberPaid,
        copay: adjudication.pricing.copay,
        fraudScore: adjudication.fraudScore,
        rejectCodes: adjudication.rejectCodes,
        decisionReason: adjudication.decisionReason,
        pricingExplanation: adjudication.pricing.explanation,
      };

      setClaims(prev => prev.map(c => c.id === baseClaim.id ? enriched : c));
      setResult(enriched);
      setProcessing(false);

      toast.success(`Claim ${baseClaim.claimNumber} ${adjudication.status.toLowerCase()}`);
    }, 680);
  };

  const submitNewClaim = () => {
    const newClaim = {
      id: 'demo-' + Date.now(),
      claimNumber: 'CLM-' + Math.floor(990000 + Math.random() * 80000),
      memberId: 'm-48291',
      memberName: 'Test Member',
      pharmacyId: 'ph-102',
      pharmacyName: 'Demo Pharmacy',
      drugId: 'd-8841',
      drugName: 'Eliquis 5mg',
      ndc: '00003000001',
      dateOfService: '2026-06-13',
      quantity: 30,
      daysSupply: 30,
      billedAmount: 342,
      status: 'PROCESSING',
    };
    setClaims(prev => [newClaim, ...prev]);
    runAdjudication(newClaim);
  };

  return (
    <Box>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Claims Adjudication Engine</Typography>
          <Typography color="text.secondary">Real-time + batch processing • Idempotent • Full audit trail</Typography>
        </Box>
        <Button variant="contained" onClick={submitNewClaim} sx={{ bgcolor: '#0f766e' }}>
          Submit New Test Claim
        </Button>
        <Button variant="outlined" onClick={() => exportClaimsCSV(claims)} sx={{ ml: 1 }}>
          Export Visible Claims (CSV)
        </Button>
        <Button variant="outlined" onClick={() => exportClaimsPDF(claims)} sx={{ ml: 1 }}>
          Export PDF
        </Button>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} lg={7}>
          <Card>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom>Claims Queue — Live</Typography>
              <Box sx={{ height: 460 }}>
                <DataGrid
                  rows={claims}
                  columns={columns}
                  onRowClick={(r) => {
                    setSelected(r.row);
                    setResult(r.row);
                  }}
                  sx={{ border: 'none' }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={5}>
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom>Adjudication Simulator</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                This runs the exact same pricing + rules engine used in production.
              </Typography>

              {selected && (
                <Box sx={{ mb: 2 }}>
                  <Typography fontWeight={600}>{selected.claimNumber} — {selected.drugName}</Typography>
                  <Typography variant="body2">Billed: ${selected.billedAmount}</Typography>
                </Box>
              )}

              <Button 
                fullWidth 
                variant="contained" 
                disabled={processing || !selected}
                onClick={() => selected && runAdjudication(selected)}
                sx={{ mb: 2, bgcolor: '#0f766e' }}
              >
                {processing ? 'RUNNING RULES ENGINE...' : 'RUN ADJUDICATION'}
              </Button>

              {processing && <LinearProgress />}
            </CardContent>
          </Card>

          {result && (
            <Card>
              <CardContent>
                <Typography variant="subtitle1" fontWeight={700}>Decision</Typography>
                <Chip 
                  label={result.status} 
                  className={`status-${String(result.status).toLowerCase()}`} 
                  sx={{ my: 1.5, fontSize: 15, height: 32, px: 1 }} 
                />

                <Typography variant="body2" sx={{ mb: 1 }}>{result.decisionReason}</Typography>

                <Divider sx={{ my: 2 }} />

                <Typography variant="body2" fontWeight={600}>Financial Outcome</Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, mt: 1 }}>
                  <div>Allowed: <strong>${result.planPaid + result.memberPaid}</strong></div>
                  <div>Plan Pays: <strong style={{ color: '#0f766e' }}>${result.planPaid}</strong></div>
                  <div>Member Pays: <strong>${result.memberPaid}</strong></div>
                  <div>Fraud Score: <strong>{result.fraudScore}</strong></div>
                </Box>

                {result.pricingExplanation && (
                  <Box sx={{ mt: 2, fontSize: 12, bgcolor: '#f8fafc', p: 1.5, borderRadius: 1 }}>
                    {result.pricingExplanation.map((line: string, i: number) => (
                      <div key={i}>• {line}</div>
                    ))}
                  </Box>
                )}

                {result.rejectCodes?.length > 0 && (
                  <Alert severity="warning" sx={{ mt: 2 }}>Reject / Pend Codes: {result.rejectCodes.join(', ')}</Alert>
                )}
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>

      <Box sx={{ mt: 4, fontSize: 12, color: '#64748b' }}>
        Real-time claims via NestJS WebSocket Gateway + shared adjudication engine.
      </Box>
    </Box>
  );
}

// Export helpers for Claims page
function exportClaimsCSV(rows: any[]) {
  if (!rows?.length) return;
  const csv = Papa.unparse(rows);
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = `claims_${Date.now()}.csv`; a.click();
  toast.success('CSV exported');
}

function exportClaimsPDF(rows: any[]) {
  const doc = new jsPDF();
  doc.text('AetherPBM Claims Export', 14, 20);
  autoTable(doc, { startY: 28, head: [['Claim #', 'Member', 'Drug', 'Billed', 'Status']], body: rows.slice(0, 25).map((r: any) => [r.claimNumber, r.memberName, r.drugName, r.billedAmount, r.status]) });
  doc.save(`claims_${Date.now()}.pdf`);
  toast.success('PDF exported');
}

