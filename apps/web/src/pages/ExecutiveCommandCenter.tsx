import React, { useState, useEffect } from 'react';
import { 
  Grid, Card, CardContent, Typography, Box, Button, Chip,
  LinearProgress, Table, TableBody, TableCell, TableHead, TableRow
} from '@mui/material';
import { 
  TrendingUp, TrendingDown, AttachMoney, LocalHospital, 
  Warning, CheckCircle, People, Speed 
} from '@mui/icons-material';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, PieChart, Pie, Cell 
} from 'recharts';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useDispatch } from 'react-redux';
import { addNotification } from '../store';
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import Papa from 'papaparse';
import { io, Socket } from 'socket.io-client';

// Realistic live enterprise data
const kpiData = [
  { label: 'Claims Today', value: '2,841,392', change: '+4.2%', positive: true, icon: <Speed /> },
  { label: 'Net Plan Cost / Claim', value: '$68.12', change: '-7.8%', positive: true, icon: <AttachMoney /> },
  { label: 'Auto-Adjudication Rate', value: '93.8%', change: '+1.9%', positive: true, icon: <CheckCircle /> },
  { label: 'Active Members', value: '50.2M', change: '+180k', positive: true, icon: <People /> },
];

const trendData = [
  { day: 'Jun 6', claims: 2.41, cost: 71.4, auto: 92.1 },
  { day: 'Jun 7', claims: 2.68, cost: 69.8, auto: 93.0 },
  { day: 'Jun 8', claims: 2.91, cost: 67.3, auto: 93.5 },
  { day: 'Jun 9', claims: 2.55, cost: 69.1, auto: 92.8 },
  { day: 'Jun 10', claims: 2.78, cost: 66.9, auto: 94.1 },
  { day: 'Jun 11', claims: 2.84, cost: 68.1, auto: 93.8 },
];

const costByCategory = [
  { name: 'Specialty', value: 41, color: '#0f766e' },
  { name: 'Brand', value: 33, color: '#1e40af' },
  { name: 'Generic', value: 19, color: '#059669' },
  { name: 'Other', value: 7, color: '#64748b' },
];

const topPharmacies = [
  { id: 'ph1', name: 'CVS #4821 — Miami', claims: 14290, fillRate: 98.4, score: 94.2, savings: 1842000 },
  { id: 'ph2', name: 'Walgreens #2190 — Chicago', claims: 11940, fillRate: 97.1, score: 91.8, savings: 1421000 },
  { id: 'ph3', name: 'Optum Mail — National', claims: 28400, fillRate: 99.6, score: 96.7, savings: 4210000 },
];

const recentFwa = [
  { id: 'c-994821', member: 'Maria G.', pharmacy: 'Corner Pharmacy FL', score: 89.4, amount: 14280, flag: 'Excessive qty + low perf pharmacy' },
  { id: 'c-994873', member: 'Robert T.', pharmacy: 'MedFirst TX', score: 81.2, amount: 8740, flag: 'Unusual doctor shopping pattern' },
];

const columns: GridColDef[] = [
  { field: 'claimNumber', headerName: 'Claim #', width: 130, flex: 1 },
  { field: 'memberName', headerName: 'Member', width: 160 },
  { field: 'drugName', headerName: 'Drug', width: 210, flex: 1.4 },
  { field: 'billedAmount', headerName: 'Billed', type: 'number', width: 100, valueFormatter: (p: any) => `$${p.value?.toLocaleString()}` },
  { field: 'planPaid', headerName: 'Plan Paid', type: 'number', width: 110, valueFormatter: (p: any) => `$${p.value?.toLocaleString()}` },
  { 
    field: 'status', 
    headerName: 'Status', 
    width: 120,
    renderCell: (p: any) => <Chip label={p.value} size="small" className={`status-${String(p.value).toLowerCase()}`} />
  },
  { field: 'fraudScore', headerName: 'Fraud Score', width: 120, renderCell: (p: any) => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <LinearProgress 
        variant="determinate" 
        value={Math.min(Number(p.value) || 0, 100)} 
        sx={{ width: 58, height: 6, borderRadius: 3 }} 
        color={Number(p.value) > 70 ? 'error' : 'warning'} 
      />
      <span style={{ fontWeight: 700 }}>{p.value}</span>
    </Box>
  )},
];

const mockClaims = [
  { id: 'c1', claimNumber: 'CLM-849291', memberName: 'James Patel', drugName: 'Eliquis 5mg', billedAmount: 684, planPaid: 612, status: 'APPROVED', fraudScore: 11.4 },
  { id: 'c2', claimNumber: 'CLM-849304', memberName: 'Sofia Ramirez', drugName: 'Humira (specialty)', billedAmount: 8420, planPaid: 7391, status: 'APPROVED', fraudScore: 23.1 },
  { id: 'c3', claimNumber: 'CLM-849319', memberName: 'Marcus Lee', drugName: 'Lantus SoloSTAR', billedAmount: 412, planPaid: 87, status: 'PENDED', fraudScore: 41.8 },
];

export default function ExecutiveCommandCenter() {
  const dispatch = useDispatch();
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [liveClaims, setLiveClaims] = useState<any[]>(mockClaims);

  // Live WebSocket connection (connects to NestJS /live namespace)
  useEffect(() => {
    const socket: Socket = io('http://localhost:4000/live', { transports: ['websocket'] });

    socket.on('claim:adjudicated', (payload: any) => {
      setLiveClaims(prev => [payload, ...prev].slice(0, 12));
      dispatch(addNotification(`Live claim ${payload.claimNumber} adjudicated`));
    });

    socket.on('claim:live', (payload: any) => {
      setLiveClaims(prev => [payload, ...prev].slice(0, 12));
    });

    return () => { socket.disconnect(); };
  }, [dispatch]);

  const runGlobalOptimization = () => {
    setLoadingAction('optimize');
    setTimeout(() => {
      dispatch(addNotification('AI optimization complete — identified $4.87M in formulary savings opportunities'));
      toast.success('Global optimization run. $4.87M potential savings surfaced.');
      setLoadingAction(null);
    }, 1450);
  };

  return (
    <Box>
      {/* Hero Header */}
      <Box className="command-center-header" sx={{ p: 4, borderRadius: 3, mb: 3, color: 'white' }}>
        <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-1px' }}>
          Executive Command Center
        </Typography>
        <Typography sx={{ opacity: 0.9, mt: 0.5 }}>
          Real-time intelligence across 50.2 million members • Updated 18 seconds ago
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
          <Button 
            variant="contained" 
            onClick={runGlobalOptimization}
            disabled={!!loadingAction}
            sx={{ bgcolor: '#14b8a6', fontWeight: 700, '&:hover': { bgcolor: '#0f766e' } }}
          >
            {loadingAction === 'optimize' ? 'Running AI Optimization...' : 'Run AI Cost Optimization'}
          </Button>
          <Button 
            variant="outlined" 
            sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.5)' }}
            onClick={() => exportExecutivePDF()}
          >
            Export Executive PDF
          </Button>
          <Button 
            variant="outlined" 
            sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.5)' }}
            onClick={() => exportClaimsCSV(liveClaims)}
          >
            Export Claims (CSV)
          </Button>
        </Box>
      </Box>

      {/* KPI Row */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {kpiData.map((kpi, idx) => (
          <Grid item xs={12} sm={6} md={3} key={idx}>
            <Card className="kpi-card">
              <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Box sx={{ color: '#0f766e' }}>{kpi.icon}</Box>
                  <Chip 
                    size="small" 
                    label={kpi.change} 
                    color={kpi.positive ? 'success' : 'error'} 
                    icon={kpi.positive ? <TrendingUp fontSize="small" /> : <TrendingDown fontSize="small" />} 
                  />
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 800, mt: 1.5, mb: 0.5 }}>{kpi.value}</Typography>
                <Typography variant="body2" color="text.secondary">{kpi.label}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5}>
        {/* Trend Charts */}
        <Grid item xs={12} lg={7}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>7-Day Performance</Typography>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Line yAxisId="left" type="monotone" dataKey="claims" stroke="#0f766e" strokeWidth={3} name="Claims (M)" />
                  <Line yAxisId="right" type="monotone" dataKey="cost" stroke="#1e40af" strokeWidth={2.5} name="Avg Cost/Claim $" />
                  <Line yAxisId="right" type="monotone" dataKey="auto" stroke="#059669" strokeWidth={2} strokeDasharray="4 2" name="Auto-adj %" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Cost Mix */}
        <Grid item xs={12} lg={5}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>Net Spend by Category (MTD)</Typography>
              <Box sx={{ display: 'flex', height: 260, alignItems: 'center' }}>
                <ResponsiveContainer width="55%" height={220}>
                  <PieChart>
                    <Pie data={costByCategory} dataKey="value" nameKey="name" cx="50%" cy="46%" outerRadius={92} label>
                      {costByCategory.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <Box>
                  {costByCategory.map((c, i) => (
                    <Box key={i} sx={{ display: 'flex', alignItems: 'center', mb: 1.5, gap: 1.5 }}>
                      <Box sx={{ width: 14, height: 14, bgcolor: c.color, borderRadius: 1 }} />
                      <Typography variant="body2" sx={{ flex: 1 }}>{c.name}</Typography>
                      <Typography variant="body2" fontWeight={700}>{c.value}%</Typography>
                    </Box>
                  ))}
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Top Performing Pharmacies */}
        <Grid item xs={12} lg={7}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Top Pharmacy Partners — Performance &amp; Savings</Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Pharmacy</TableCell>
                    <TableCell align="right">Claims (MTD)</TableCell>
                    <TableCell align="right">Fill Rate</TableCell>
                    <TableCell align="right">Quality Score</TableCell>
                    <TableCell align="right">Cost Savings Generated</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {topPharmacies.map(p => (
                    <TableRow key={p.id} hover>
                      <TableCell sx={{ fontWeight: 600 }}>{p.name}</TableCell>
                      <TableCell align="right">{p.claims.toLocaleString()}</TableCell>
                      <TableCell align="right"><Chip size="small" label={`${p.fillRate}%`} color="success" /></TableCell>
                      <TableCell align="right">{p.score}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: '#059669' }}>${(p.savings / 1e6).toFixed(2)}M</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Grid>

        {/* FWA Alerts */}
        <Grid item xs={12} lg={5}>
          <Card sx={{ border: '1px solid #fee2e2' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                <Warning color="error" />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>Active FWA Alerts</Typography>
              </Box>
              {recentFwa.map((alert, i) => (
                <Box key={i} sx={{ mb: 2.25, p: 1.75, border: '1px solid #fecaca', borderRadius: 2, bgcolor: '#fff1f2' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography fontWeight={700}>{alert.id}</Typography>
                    <Chip size="small" label={`Fraud ${alert.score}`} color="error" />
                  </Box>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>{alert.member} • {alert.pharmacy}</Typography>
                  <Typography variant="body2" color="error" sx={{ mt: 0.5, fontWeight: 600 }}>${alert.amount.toLocaleString()} • {alert.flag}</Typography>
                  <Button size="small" sx={{ mt: 1 }} onClick={() => toast('Opening FWA case in new tab (demo)')}>Investigate</Button>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        {/* Live Claims Feed */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>Live Claims Stream (last 60 seconds)</Typography>
                <Chip label="LIVE" color="success" className="live-dot" />
              </Box>

              <Box sx={{ height: 320, width: '100%' }}>
                <DataGrid
                  rows={liveClaims}
                  columns={columns}
                  hideFooter
                  disableRowSelectionOnClick
                  sx={{ border: 'none' }}
                />
              </Box>

              <Box sx={{ textAlign: 'right', mt: 1 }}>
                <Button variant="text" onClick={() => toast('Full real-time claims feed available in production via WebSocket + Kafka')}>
                  View Full Live Queue →
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

// ===== Export helpers (PDF + CSV using libs already declared in package.json) =====

function exportExecutivePDF() {
  const doc = new jsPDF();
  doc.setFontSize(18);
  doc.text('AetherPBM Executive Report', 14, 22);
  doc.setFontSize(11);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);
  doc.text('Confidential — For Internal Use Only', 14, 36);

  autoTable(doc, {
    startY: 44,
    head: [['Metric', 'Value', 'Trend']],
    body: [
      ['Claims Today', '2,841,392', '+4.2%'],
      ['Net Plan Cost / Claim', '$68.12', '-7.8%'],
      ['Auto-Adjudication Rate', '93.8%', '+1.9%'],
      ['Active Members', '50.2M', '+180k'],
    ],
  });
  doc.save(`AetherPBM_Executive_Report_${new Date().toISOString().slice(0,10)}.pdf`);
  toast.success('Executive PDF downloaded');
}

function exportClaimsCSV(rows: any[]) {
  if (!rows || rows.length === 0) { toast.error('No data'); return; }
  const csv = Papa.unparse(rows.map((r: any) => ({
    claimNumber: r.claimNumber, member: r.memberName || r.member, drug: r.drugName,
    billed: r.billedAmount, planPaid: r.planPaid, status: r.status, fraudScore: r.fraudScore
  })));
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `claims_${new Date().toISOString().slice(0,10)}.csv`; a.click();
  toast.success('Claims exported (CSV - opens in Excel)');
}

