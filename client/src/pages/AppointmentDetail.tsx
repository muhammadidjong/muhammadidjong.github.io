import React from 'react';
import { Box, Typography, Card, CardContent } from '@mui/material';

const AppointmentDetail: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Appointment Detail
      </Typography>
      <Card>
        <CardContent>
          <Typography>Appointment detail page would be implemented here.</Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default AppointmentDetail;