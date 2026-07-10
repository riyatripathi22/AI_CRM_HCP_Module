import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Paper, Typography, TextField, MenuItem, RadioGroup,
  FormControlLabel, Radio, Button, Grid, CircularProgress, Chip, Stack,
  Snackbar, Alert, List, ListItem, ListItemText, ListItemButton,
} from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ManageSearchIcon from '@mui/icons-material/ManageSearch';
import {
  updateField, saveInteraction, updateInteraction, summarizeVoiceNote,
  transcribeVoiceNote, getFollowupSuggestions, resetForm,
} from '../redux/interactionSlice';
import SearchInteractionsDialog from './SearchInteractionsDialog';
import SearchItemsDialog from './SearchItemsDialog';

const interactionTypes = ['Meeting', 'Call', 'Email', 'Conference'];
const MATERIAL_OPTIONS = ['Brochure', 'Leaflet', 'Clinical Study', 'Product Sample Kit', 'Case Study'];
const SAMPLE_OPTIONS = ['Product X 10mg', 'Product X 20mg', 'Product Y Trial Pack', 'Vitamin Sample'];

function InteractionForm() {
  const dispatch = useDispatch();
  const { form, saveStatus, voiceStatus, editingId, followupSuggestions, followupStatus } =
    useSelector((state) => state.interaction);

  const [materialInput, setMaterialInput] = useState('');
  const [materialsList, setMaterialsList] = useState(
    form.materials_shared ? form.materials_shared.split(',').filter(Boolean) : []
  );
  const [materialDialogOpen, setMaterialDialogOpen] = useState(false);

  const [sampleInput, setSampleInput] = useState('');
  const [samplesList, setSamplesList] = useState(
    form.samples_distributed ? form.samples_distributed.split(',').filter(Boolean) : []
  );
  const [sampleDialogOpen, setSampleDialogOpen] = useState(false);

  const [attachments, setAttachments] = useState([]);
  const [errors, setErrors] = useState({});
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [searchOpen, setSearchOpen] = useState(false);

  const handleChange = (field) => (e) => {
    dispatch(updateField({ field, value: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.hcp_name.trim()) newErrors.hcp_name = 'HCP Name is required';
    if (!form.interaction_date) newErrors.interaction_date = 'Date is required';
    if (!form.interaction_type) newErrors.interaction_type = 'Interaction Type is required';
    if (!form.topics_discussed.trim()) newErrors.topics_discussed = 'Topics Discussed is required';
    return newErrors;
  };

  const handleSave = async () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSnackbar({ open: true, message: Object.values(validationErrors)[0], severity: 'error' });
      return;
    }
    try {
      if (editingId) {
        await dispatch(updateInteraction({ id: editingId, data: form })).unwrap();
        setSnackbar({ open: true, message: '✅ Interaction Updated Successfully', severity: 'success' });
      } else {
        await dispatch(saveInteraction(form)).unwrap();
        setSnackbar({ open: true, message: '✅ Interaction Logged Successfully', severity: 'success' });
      }
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to save. Check backend connection.', severity: 'error' });
    }
  };

  const handleCancelEdit = () => {
    dispatch(resetForm());
    setSnackbar({ open: true, message: 'Edit cancelled', severity: 'info' });
  };

  const handleAddMaterial = () => {
    if (!materialInput.trim()) return;
    const updated = [...materialsList, materialInput.trim()];
    setMaterialsList(updated);
    dispatch(updateField({ field: 'materials_shared', value: updated.join(', ') }));
    setMaterialInput('');
  };

  const handleSelectMaterial = (item) => {
    const updated = [...materialsList, item];
    setMaterialsList(updated);
    dispatch(updateField({ field: 'materials_shared', value: updated.join(', ') }));
  };

  const handleAddSample = () => {
    if (!sampleInput.trim()) return;
    const updated = [...samplesList, sampleInput.trim()];
    setSamplesList(updated);
    dispatch(updateField({ field: 'samples_distributed', value: updated.join(', ') }));
    setSampleInput('');
  };

  const handleSelectSample = (item) => {
    const updated = [...samplesList, item];
    setSamplesList(updated);
    dispatch(updateField({ field: 'samples_distributed', value: updated.join(', ') }));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files).map((f) => ({ name: f.name, uploaded: true }));
    setAttachments((prev) => [...prev, ...files]);
  };

  const handleVoiceFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    dispatch(transcribeVoiceNote(file));
  };

  const handleSummarizeTypedNote = () => {
    if (!form.topics_discussed.trim()) return;
    dispatch(summarizeVoiceNote(form.topics_discussed));
  };

  const handleGetFollowup = () => {
    const context = `${form.topics_discussed} ${form.outcomes}`.trim();
    if (!context) return;
    dispatch(getFollowupSuggestions(context));
  };

  const handleAddFollowupSuggestion = (suggestion) => {
    const current = form.follow_up_actions ? form.follow_up_actions + '; ' : '';
    dispatch(updateField({ field: 'follow_up_actions', value: current + suggestion }));
  };

  const voiceLoading = voiceStatus === 'loading' || voiceStatus === 'transcribing';

  return (
    <Paper elevation={1} sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="h6">
          {editingId ? `Editing Interaction #${editingId}` : 'Interaction Details'}
        </Typography>
        <Button size="small" startIcon={<ManageSearchIcon />} onClick={() => setSearchOpen(true)}>
          Search Past Interactions
        </Button>
      </Box>

      {editingId && (
        <Alert severity="info" sx={{ mb: 2 }} action={
          <Button size="small" onClick={handleCancelEdit}>Cancel Edit</Button>
        }>
          You are editing an existing interaction.
        </Alert>
      )}

      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth required label="HCP Name" value={form.hcp_name}
            onChange={handleChange('hcp_name')}
            error={Boolean(errors.hcp_name)} helperText={errors.hcp_name || ''}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth required select label="Interaction Type"
            value={form.interaction_type} onChange={handleChange('interaction_type')}
            error={Boolean(errors.interaction_type)} helperText={errors.interaction_type || ''}
            sx={{ '& .MuiInputBase-root': { minWidth: 160 } }}
          >
            {interactionTypes.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
          </TextField>
        </Grid>

        <Grid item xs={12} sm={6}>
          <Typography variant="caption" color={errors.interaction_date ? 'error' : 'text.secondary'} sx={{ display: 'block', mb: 0.5 }}>
            Date *
          </Typography>
          <TextField
            fullWidth type="date" value={form.interaction_date}
            onChange={handleChange('interaction_date')}
            error={Boolean(errors.interaction_date)} helperText={errors.interaction_date || ''}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
            Time
          </Typography>
          <TextField
            fullWidth type="time" value={form.interaction_time}
            onChange={handleChange('interaction_time')}
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth label="Attendees" placeholder="Enter names or search..."
            value={form.attendees} onChange={handleChange('attendees')}
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth required multiline rows={3} label="Topics Discussed"
            placeholder="Type discussion points, or upload/summarize a voice note below..."
            value={form.topics_discussed} onChange={handleChange('topics_discussed')}
            error={Boolean(errors.topics_discussed)} helperText={errors.topics_discussed || ''}
          />
          <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap', gap: 1 }}>
            <Button size="small" variant="outlined" component="label" startIcon={<UploadFileIcon />} disabled={voiceLoading}>
              {voiceStatus === 'transcribing' ? 'Transcribing...' : 'Upload Voice Note'}
              <input type="file" accept="audio/*" hidden onChange={handleVoiceFileChange} />
            </Button>
            <Button
              size="small" variant="outlined" startIcon={<AutoAwesomeIcon />}
              onClick={handleSummarizeTypedNote}
              disabled={voiceLoading || !form.topics_discussed.trim()}
            >
              {voiceStatus === 'loading' ? <CircularProgress size={16} sx={{ mr: 1 }} /> : null}
              {voiceStatus === 'loading' ? 'Summarizing...' : 'Summarize Typed Note'}
            </Button>
          </Stack>
        </Grid>

        <Grid item xs={12} sm={6}>
          <Stack direction="row" spacing={1}>
            <TextField
              fullWidth label="Materials Shared" placeholder="Type to add"
              value={materialInput} onChange={(e) => setMaterialInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddMaterial())}
            />
            <Button variant="outlined" onClick={() => setMaterialDialogOpen(true)}><SearchIcon fontSize="small" /></Button>
            <Button variant="contained" onClick={handleAddMaterial}><AddIcon fontSize="small" /></Button>
          </Stack>
          <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap', gap: 0.5 }}>
            {materialsList.map((m, i) => <Chip key={i} label={m} size="small" />)}
          </Stack>
        </Grid>

        <Grid item xs={12} sm={6}>
          <Stack direction="row" spacing={1}>
            <TextField
              fullWidth label="Samples Distributed" placeholder="Type to add"
              value={sampleInput} onChange={(e) => setSampleInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSample())}
            />
            <Button variant="outlined" onClick={() => setSampleDialogOpen(true)}><SearchIcon fontSize="small" /></Button>
            <Button variant="contained" onClick={handleAddSample}><AddIcon fontSize="small" /></Button>
          </Stack>
          <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap', gap: 0.5 }}>
            {samplesList.map((s, i) => <Chip key={i} label={s} size="small" color="primary" variant="outlined" />)}
          </Stack>
        </Grid>

        {/* Attachments / Sentiment / Outcomes - equal-height aligned row */}
        <Grid item xs={12} sm={4}>
          <Box sx={{ p: 2, border: '1px solid #eee', borderRadius: 2, height: '100%' }}>
            <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>Attachments</Typography>
            <Button variant="outlined" component="label" startIcon={<AttachFileIcon />} size="small">
              Choose File
              <input type="file" hidden multiple onChange={handleFileChange} />
            </Button>
            <List dense sx={{ mt: 1 }}>
              {attachments.map((file, i) => (
                <ListItem
                  key={i}
                  sx={{ border: '1px solid #eee', borderRadius: 1, mb: 0.5, px: 1 }}
                  secondaryAction={
                    <Chip icon={<CheckCircleIcon fontSize="small" />} label="Uploaded" size="small" color="success" variant="outlined" />
                  }
                >
                  <ListItemText primary={file.name} primaryTypographyProps={{ variant: 'body2' }} />
                </ListItem>
              ))}
            </List>
          </Box>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Box sx={{ p: 2, border: '1px solid #eee', borderRadius: 2, height: '100%' }}>
            <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>Observed/Inferred HCP Sentiment</Typography>
            <RadioGroup value={form.sentiment} onChange={handleChange('sentiment')}>
              <FormControlLabel value="Positive" control={<Radio size="small" />} label="Positive" />
              <FormControlLabel value="Neutral" control={<Radio size="small" />} label="Neutral" />
              <FormControlLabel value="Negative" control={<Radio size="small" />} label="Negative" />
            </RadioGroup>
          </Box>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Box sx={{ p: 2, border: '1px solid #eee', borderRadius: 2, height: '100%' }}>
            <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>Outcomes</Typography>
            <TextField
              fullWidth multiline rows={3} placeholder="Key outcomes or agreements..."
              value={form.outcomes} onChange={handleChange('outcomes')}
            />
          </Box>
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth multiline rows={2} label="Follow-up Actions" placeholder="Enter next steps or tasks..."
            value={form.follow_up_actions} onChange={handleChange('follow_up_actions')}
          />
          <Button
            size="small" variant="outlined" startIcon={<AutoAwesomeIcon />} sx={{ mt: 1 }}
            onClick={handleGetFollowup} disabled={followupStatus === 'loading'}
          >
            {followupStatus === 'loading' ? <CircularProgress size={16} sx={{ mr: 1 }} /> : null}
            Suggest Follow-up (AI)
          </Button>

          {followupSuggestions.length > 0 && (
            <List dense sx={{ mt: 1 }}>
              {followupSuggestions.map((s, i) => (
                <ListItemButton
                  key={i}
                  onClick={() => handleAddFollowupSuggestion(s)}
                  sx={{ border: '1px solid #eee', borderRadius: 1, mb: 0.5 }}
                >
                  <ListItemText primary={`✔ ${s}`} secondary="Click to add to Follow-up Actions" />
                </ListItemButton>
              ))}
            </List>
          )}
        </Grid>

        <Grid item xs={12}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button variant="contained" onClick={handleSave} disabled={saveStatus === 'loading'}>
              {saveStatus === 'loading'
                ? <CircularProgress size={22} color="inherit" />
                : editingId ? 'Update Interaction' : 'Log Interaction'}
            </Button>
          </Box>
        </Grid>
      </Grid>

      <Snackbar
        open={snackbar.open} autoHideDuration={4000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      <SearchInteractionsDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
      <SearchItemsDialog
        open={materialDialogOpen} onClose={() => setMaterialDialogOpen(false)}
        title="Search Materials" options={MATERIAL_OPTIONS} onSelect={handleSelectMaterial}
      />
      <SearchItemsDialog
        open={sampleDialogOpen} onClose={() => setSampleDialogOpen(false)}
        title="Search Samples" options={SAMPLE_OPTIONS} onSelect={handleSelectSample}
      />
    </Paper>
  );
}

export default InteractionForm;