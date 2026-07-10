import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button,
  List, ListItem, ListItemText, Chip, CircularProgress, Typography, Box,
} from '@mui/material';
import { searchInteractions, loadInteractionIntoForm } from '../redux/interactionSlice';

function SearchInteractionsDialog({ open, onClose }) {
  const dispatch = useDispatch();
  const { searchResults, searchStatus } = useSelector((state) => state.interaction);
  const [query, setQuery] = useState('');

  const handleSearch = () => {
    dispatch(searchInteractions(query.trim()));
  };

  const handleEdit = (record) => {
    dispatch(loadInteractionIntoForm(record));
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Search Past Interactions</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', gap: 1, mb: 2, mt: 1 }}>
          <TextField
            fullWidth size="small" label="HCP Name" placeholder="e.g. Dr. Smith"
            value={query} onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <Button variant="contained" onClick={handleSearch}>Search</Button>
        </Box>

        {searchStatus === 'loading' && (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
            <CircularProgress size={24} />
          </Box>
        )}

        {searchStatus === 'succeeded' && searchResults.length === 0 && (
          <Typography variant="body2" color="text.secondary">No interactions found.</Typography>
        )}

        <List>
          {searchResults.map((r) => (
            <ListItem
              key={r.id}
              secondaryAction={<Button size="small" onClick={() => handleEdit(r)}>Edit</Button>}
              sx={{ border: '1px solid #eee', borderRadius: 1, mb: 1 }}
            >
              <ListItemText
                primary={`${r.hcp_name} — ${r.interaction_date || 'no date'}`}
                secondary={
                  <>
                    <Chip
                      size="small"
                      label={r.sentiment || 'Neutral'}
                      color={r.sentiment === 'Positive' ? 'success' : r.sentiment === 'Negative' ? 'error' : 'default'}
                      sx={{ mr: 1, mt: 0.5 }}
                    />
                    {r.outcomes}
                  </>
                }
              />
            </ListItem>
          ))}
        </List>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}

export default SearchInteractionsDialog;