import React from 'react';
import { Box, Typography, Container } from '@mui/material';
import InteractionForm from '../components/InteractionForm';
import AIChatPanel from '../components/AIChatPanel';

function LogInteractionPage() {
  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h5" fontWeight={600} gutterBottom>
        Log HCP Interaction
      </Typography>
      <Box
        sx={{
          mt: 2,
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: 3,
          alignItems: 'stretch',
        }}
      >
        <Box sx={{ flex: '0 0 65%', minWidth: 0 }}>
          <InteractionForm />
        </Box>
        <Box sx={{ flex: '0 0 35%', minWidth: 0 }}>
          <AIChatPanel />
        </Box>
      </Box>
    </Container>
  );
}

export default LogInteractionPage;