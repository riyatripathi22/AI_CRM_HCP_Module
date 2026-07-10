import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Container, Typography, Paper, TextField, Table, TableHead, TableRow,
  TableCell, TableBody, Chip, IconButton, Box, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import {
  fetchAllInteractions, deleteInteraction, loadInteractionIntoForm,
} from '../redux/interactionSlice';

function HistoryPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { allInteractions, listStatus } = useSelector((state) => state.interaction);
  const [query, setQuery] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => {
    dispatch(fetchAllInteractions());
  }, [dispatch]);

  const filtered = allInteractions.filter((r) =>
    r.hcp_name?.toLowerCase().includes(query.toLowerCase())
  );

  const handleEdit = (record) => {
    dispatch(loadInteractionIntoForm(record));
    navigate('/');
  };

  const handleDeleteConfirmed = () => {
    dispatch(deleteInteraction(confirmDelete));
    setConfirmDelete(null);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h5" fontWeight={600} gutterBottom>Interaction History</Typography>

      <TextField
        fullWidth size="small" placeholder="Search by HCP name..."
        value={query} onChange={(e) => setQuery(e.target.value)}
        sx={{ mb: 2, maxWidth: 400 }}
      />

      <Paper elevation={1}>
        {listStatus === 'loading' ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>HCP Name</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Sentiment</TableCell>
                <TableCell>Outcomes</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell>👨‍⚕️ {row.hcp_name}</TableCell>
                  <TableCell>{row.interaction_date || '—'}</TableCell>
                  <TableCell>
                    {row.interaction_type === 'Meeting' ? '📅 ' : row.interaction_type === 'Call' ? '📞 ' : row.interaction_type === 'Email' ? '📧 ' : ''}
                    {row.interaction_type || '—'}
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={
                        row.sentiment === 'Positive' ? '🟢 Positive'
                        : row.sentiment === 'Negative' ? '🔴 Negative' : '🟡 Neutral'
                      }
                      color={
                        row.sentiment === 'Positive' ? 'success'
                        : row.sentiment === 'Negative' ? 'error' : 'default'
                      }
                    />
                  </TableCell>
                  <TableCell sx={{ maxWidth: 250 }}>{row.outcomes || '—'}</TableCell>
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => handleEdit(row)}><EditIcon fontSize="small" /></IconButton>
                    <IconButton size="small" onClick={() => setConfirmDelete(row.id)}><DeleteIcon fontSize="small" /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ color: 'text.secondary', py: 3 }}>
                    No interactions found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </Paper>

      <Dialog open={Boolean(confirmDelete)} onClose={() => setConfirmDelete(null)}>
        <DialogTitle>Delete this interaction?</DialogTitle>
        <DialogContent>This action cannot be undone.</DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDelete(null)}>Cancel</Button>
          <Button color="error" onClick={handleDeleteConfirmed}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default HistoryPage;