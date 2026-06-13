import React from 'react';
import { Card, CardContent, Typography, Box, Button } from '@mui/material';
import toast from 'react-hot-toast';

export default function PharmacyPortal() {
  return (
    <Box>
      <Typography variant="h4" fontWeight={800}>Pharmacy Portal — Dispensing &amp; Claims</Typography>
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography>Prescription Queue: 14 pending fills</Typography>
          <Button sx={{ mt: 2 }} variant="contained" onClick={() => toast.success('Claim submitted to AetherPBM — adjudication response in 87ms')}>Submit Test Fill &amp; Claim</Button>
        </CardContent>
      </Card>
    </Box>
  );
}
