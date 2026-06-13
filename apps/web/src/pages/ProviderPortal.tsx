import React from 'react';
import { Card, CardContent, Typography, Button, Box } from '@mui/material';
import toast from 'react-hot-toast';

export default function ProviderPortal() {
  return (
    <Box>
      <Typography variant="h4" fontWeight={800} mb={1}>Provider Portal</Typography>
      <Typography color="text.secondary">Welcome, Dr. James Okoro</Typography>

      <Card sx={{ mt: 3, maxWidth: 680 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Quick Actions</Typography>
          <Button fullWidth variant="contained" sx={{ mb: 1.5, bgcolor: '#0f766e' }} onClick={() => toast('eRx form opened (demo)')}>New Electronic Prescription</Button>
          <Button fullWidth variant="outlined" onClick={() => toast('Prior Auth request submitted successfully')}>Submit Prior Authorization</Button>
          <Button fullWidth variant="outlined" sx={{ mt: 1.5 }} onClick={() => toast('Real-time benefit check returned — patient has $45 copay after deductible')}>Run Real-Time Benefit Check</Button>
        </CardContent>
      </Card>
    </Box>
  );
}
