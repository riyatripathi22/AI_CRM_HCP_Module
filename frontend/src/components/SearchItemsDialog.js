import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button,
  List, ListItemButton, ListItemText, Box, Typography,
} from '@mui/material';

function SearchItemsDialog({ open, onClose, title, options, onSelect }) {
  const [query, setQuery] = useState('');

  const filtered = options.filter((o) => o.toLowerCase().includes(query.toLowerCase()));

  const handleSelect = (item) => {
    onSelect(item);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <TextField
          fullWidth size="small" placeholder="Search..." sx={{ mt: 1, mb: 2 }}
          value={query} onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />
        <Typography variant="caption" color="text.secondary">Results</Typography>
        <List dense>
          {filtered.map((item, i) => (
            <ListItemButton key={i} onClick={() => handleSelect(item)}>
              <ListItemText primary={item} />
            </ListItemButton>
          ))}
          {filtered.length === 0 && (
            <Box sx={{ px: 2, py: 1 }}>
              <Typography variant="body2" color="text.secondary">No matches</Typography>
            </Box>
          )}
        </List>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}

export default SearchItemsDialog;