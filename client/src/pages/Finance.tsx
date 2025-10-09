import React from 'react';
import { Box, Typography, Card, CardContent } from '@mui/material';

const Finance: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Finance
      </Typography>
      <Card>
        <CardContent>
          <Typography>Financial management page would be implemented here.</Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Finance;