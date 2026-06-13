import React from 'react';
import { Card, CardContent, Typography } from '@mui/material';

export default function PriorAuthWorkbench() {
  return (
    <Card>
      <CardContent>
        <Typography variant="h5" fontWeight={700}>Prior Authorization Workbench</Typography>
        <Typography sx={{ mt: 2 }}>312 open requests • 94.2% within SLA • 41 auto-approved today by clinical rules engine.</Typography>
      </CardContent>
    </Card>
  );
}
