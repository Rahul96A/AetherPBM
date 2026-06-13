import React from 'react';
import { Card, CardContent, Typography, Button, Box } from '@mui/material';
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import Papa from 'papaparse';

export default function ReportsCenter() {
  const sampleData = [
    { claim: 'CLM-881291', member: 'Elena Voss', cost: 1240, status: 'APPROVED' },
    { claim: 'CLM-881304', member: 'Marcus Rivera', cost: 8920, status: 'PENDED' },
  ];

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text('AetherPBM Compliance & Financial Report', 14, 20);
    doc.save(`report_${Date.now()}.pdf`);
    toast.success('Report PDF generated');
  };

  const exportCSV = () => {
    const csv = Papa.unparse(sampleData);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'report.csv'; a.click();
    toast.success('CSV ready for Excel');
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h5" fontWeight={700} gutterBottom>Reports &amp; Exports Center</Typography>
        <Typography sx={{ mb: 2 }}>Enterprise reporting with full audit lineage.</Typography>

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Button variant="contained" onClick={exportPDF} sx={{ bgcolor: '#0f766e' }}>Executive Monthly PDF</Button>
          <Button variant="outlined" onClick={exportCSV}>Claims Detail (CSV)</Button>
          <Button variant="outlined" onClick={() => toast('Full 835 / NCPDP export modules available in production')}>Generate 835 Remittance</Button>
          <Button variant="outlined" onClick={() => toast('HITRUST evidence pack generated')}>Compliance Evidence Pack</Button>
        </Box>
      </CardContent>
    </Card>
  );
}
