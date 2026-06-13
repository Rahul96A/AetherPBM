import React from 'react';
import { Card, CardContent, Typography } from '@mui/material';

export default function PharmacyNetwork() {
  return (
    <Card>
      <CardContent>
        <Typography variant="h5" fontWeight={700}>Pharmacy Network Directory &amp; Analytics</Typography>
        <Typography sx={{ mt: 2 }}>4,812 in-network pharmacies • 97.3% network adequacy for urban members • 41 new credentialed this week.</Typography>
      </CardContent>
    </Card>
  );
}
