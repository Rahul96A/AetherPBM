import React from 'react';
import { Card, CardContent, Typography } from '@mui/material';

export default function EmployerPortal() {
  return (
    <Card>
      <CardContent>
        <Typography variant="h5" fontWeight={700}>Employer Benefits Dashboard</Typography>
        <Typography sx={{ mt: 2 }}>Your population of 124,800 employees generated $41.8M in net drug spend last quarter. PMPM trend is -4.3%.</Typography>
      </CardContent>
    </Card>
  );
}
