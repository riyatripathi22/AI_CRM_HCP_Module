import React, { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Container, Typography, Grid, Paper, Box, CircularProgress, Chip,
  List, ListItem, ListItemText,
} from '@mui/material';
import { fetchAllInteractions } from '../redux/interactionSlice';

function StatCard({ label, value, color }) {
  return (
    <Paper elevation={1} sx={{ p: 3, textAlign: 'center' }}>
      <Typography variant="h4" fontWeight={700} color={color || 'text.primary'}>{value}</Typography>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
    </Paper>
  );
}

function DashboardPage() {
  const dispatch = useDispatch();
  const { allInteractions, listStatus } = useSelector((state) => state.interaction);

  useEffect(() => {
    dispatch(fetchAllInteractions());
  }, [dispatch]);

  const stats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const todaysMeetings = allInteractions.filter((i) => i.interaction_date === today).length;
    const total = allInteractions.length;
    const pendingFollowUps = allInteractions.filter((i) => i.follow_up_actions?.trim()).length;
    const positive = allInteractions.filter((i) => i.sentiment === 'Positive').length;
    const negative = allInteractions.filter((i) => i.sentiment === 'Negative').length;
    const positivePct = total ? Math.round((positive / total) * 100) : 0;
    const negativePct = total ? Math.round((negative / total) * 100) : 0;

    const recentDoctors = [...new Map(
      allInteractions
        .slice()
        .reverse()
        .map((i) => [i.hcp_name, i])
    ).values()].slice(0, 5);

    return { todaysMeetings, total, pendingFollowUps, positivePct, negativePct, recentDoctors };
  }, [allInteractions]);

  if (listStatus === 'loading') {
    return (
      <Container sx={{ py: 6, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h5" fontWeight={600} gutterBottom>Dashboard</Typography>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}><StatCard label="Today's Meetings" value={stats.todaysMeetings} /></Grid>
        <Grid item xs={12} sm={4}><StatCard label="Interactions Logged" value={stats.total} /></Grid>
        <Grid item xs={12} sm={4}><StatCard label="Pending Follow-ups" value={stats.pendingFollowUps} /></Grid>
        <Grid item xs={12} sm={6}><StatCard label="Positive Sentiment" value={`${stats.positivePct}%`} color="success.main" /></Grid>
        <Grid item xs={12} sm={6}><StatCard label="Negative Sentiment" value={`${stats.negativePct}%`} color="error.main" /></Grid>
      </Grid>

      <Paper elevation={1} sx={{ p: 3 }}>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>Recent Doctors</Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {stats.recentDoctors.length === 0 && (
            <Typography variant="body2" color="text.secondary">No interactions logged yet.</Typography>
          )}
          {stats.recentDoctors.map((d, i) => (
            <Chip
              key={i}
              label={`${d.hcp_name} — ${d.sentiment || 'Neutral'}`}
              color={d.sentiment === 'Positive' ? 'success' : d.sentiment === 'Negative' ? 'error' : 'default'}
              variant="outlined"
            />
          ))}
        </Box>
      </Paper>

      <Paper elevation={1} sx={{ p: 3, mt: 3 }}>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>🕒 Recent Activity</Typography>
        <List dense>
          {allInteractions.slice(-5).reverse().map((i) => (
            <ListItem key={i.id} sx={{ borderBottom: '1px solid #f0f0f0' }}>
              <ListItemText
                primary={`📅 Logged interaction with ${i.hcp_name}`}
                secondary={i.interaction_date || 'No date'}
              />
            </ListItem>
          ))}
          {allInteractions.length === 0 && (
            <Typography variant="body2" color="text.secondary">No recent activity yet.</Typography>
          )}
        </List>
      </Paper>
    </Container>
  );
}

export default DashboardPage;