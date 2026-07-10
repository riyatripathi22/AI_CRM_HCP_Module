import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const saveInteraction = createAsyncThunk(
  'interaction/save',
  async (formData) => {
    const response = await api.post('/interactions/', formData);
    return response.data;
  }
);

export const updateInteraction = createAsyncThunk(
  'interaction/update',
  async ({ id, data }) => {
    const response = await api.put(`/interactions/${id}`, data);
    return response.data;
  }
);

export const searchInteractions = createAsyncThunk(
  'interaction/search',
  async (hcpName) => {
    const response = await api.get('/interactions/', { params: { hcp_name: hcpName } });
    return response.data;
  }
);

export const fetchAllInteractions = createAsyncThunk(
  'interaction/fetchAll',
  async () => {
    const response = await api.get('/interactions/');
    return response.data;
  }
);

export const deleteInteraction = createAsyncThunk(
  'interaction/delete',
  async (id) => {
    await api.delete(`/interactions/${id}`);
    return id;
  }
);

export const sendChatMessage = createAsyncThunk(
  'interaction/sendChatMessage',
  async (message) => {
    const response = await api.post('/chat/', { message });
    return { userMessage: message, ...response.data };
  }
);

export const summarizeVoiceNote = createAsyncThunk(
  'interaction/summarizeVoiceNote',
  async (rawText) => {
    const response = await api.post('/tools/summarize', { raw_text: rawText });
    return response.data;
  }
);

export const transcribeVoiceNote = createAsyncThunk(
  'interaction/transcribeVoiceNote',
  async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/tools/transcribe', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  }
);

export const getFollowupSuggestions = createAsyncThunk(
  'interaction/getFollowupSuggestions',
  async (context) => {
    const response = await api.post('/tools/followup', { context });
    return response.data;
  }
);

const emptyForm = {
  hcp_name: '',
  interaction_type: 'Meeting',
  interaction_date: '',
  interaction_time: '',
  attendees: '',
  topics_discussed: '',
  materials_shared: '',
  samples_distributed: '',
  sentiment: 'Neutral',
  outcomes: '',
  follow_up_actions: '',
};

const initialState = {
  form: emptyForm,
  editingId: null,
  chatMessages: [],
  saveStatus: 'idle',
  chatStatus: 'idle',
  voiceStatus: 'idle',
  searchResults: [],
  searchStatus: 'idle',
  followupSuggestions: [],
  followupStatus: 'idle',
  allInteractions: [],
  listStatus: 'idle',
  error: null,
};

const interactionSlice = createSlice({
  name: 'interaction',
  initialState,
  reducers: {
    updateField: (state, action) => {
      const { field, value } = action.payload;
      state.form[field] = value;
    },
    fillFormFromAI: (state, action) => {
      state.form = { ...state.form, ...action.payload };
    },
    loadInteractionIntoForm: (state, action) => {
      const record = action.payload;
      state.form = {
        hcp_name: record.hcp_name || '',
        interaction_type: record.interaction_type || 'Meeting',
        interaction_date: record.interaction_date || '',
        interaction_time: record.interaction_time || '',
        attendees: record.attendees || '',
        topics_discussed: record.topics_discussed || '',
        materials_shared: record.materials_shared || '',
        samples_distributed: record.samples_distributed || '',
        sentiment: record.sentiment || 'Neutral',
        outcomes: record.outcomes || '',
        follow_up_actions: record.follow_up_actions || '',
      };
      state.editingId = record.id;
    },
    resetForm: (state) => {
      state.form = emptyForm;
      state.editingId = null;
    },
    clearFollowupSuggestions: (state) => {
      state.followupSuggestions = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(saveInteraction.pending, (state) => { state.saveStatus = 'loading'; })
      .addCase(saveInteraction.fulfilled, (state) => { state.saveStatus = 'succeeded'; })
      .addCase(saveInteraction.rejected, (state, action) => {
        state.saveStatus = 'failed';
        state.error = action.error.message;
      })
      .addCase(updateInteraction.pending, (state) => { state.saveStatus = 'loading'; })
      .addCase(updateInteraction.fulfilled, (state) => {
        state.saveStatus = 'succeeded';
        state.editingId = null;
      })
      .addCase(updateInteraction.rejected, (state, action) => {
        state.saveStatus = 'failed';
        state.error = action.error.message;
      })
      .addCase(searchInteractions.pending, (state) => { state.searchStatus = 'loading'; })
      .addCase(searchInteractions.fulfilled, (state, action) => {
        state.searchStatus = 'succeeded';
        state.searchResults = action.payload;
      })
      .addCase(searchInteractions.rejected, (state) => { state.searchStatus = 'failed'; })
      .addCase(fetchAllInteractions.pending, (state) => { state.listStatus = 'loading'; })
      .addCase(fetchAllInteractions.fulfilled, (state, action) => {
        state.listStatus = 'succeeded';
        state.allInteractions = action.payload;
      })
      .addCase(fetchAllInteractions.rejected, (state) => { state.listStatus = 'failed'; })
      .addCase(deleteInteraction.fulfilled, (state, action) => {
        state.allInteractions = state.allInteractions.filter((i) => i.id !== action.payload);
      })
      .addCase(sendChatMessage.pending, (state) => { state.chatStatus = 'loading'; })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.chatStatus = 'succeeded';
        const { userMessage, tool_used, result } = action.payload;
        state.chatMessages.push({ role: 'user', content: userMessage });

        let assistantText = '';
        if (tool_used === 'log_interaction' && result && !result.error) {
          assistantText = 'Summary generated successfully.';
        } else if (tool_used === 'edit_interaction' && result && !result.error) {
          assistantText = `Updated interaction #${result.id} (${(result.updated_fields || []).join(', ')}).`;
        } else if (tool_used === 'search_interaction' && result) {
          assistantText = `Found ${result.count} matching interaction(s).`;
        } else if (tool_used === 'summarize_interaction' && result) {
          assistantText = result.summary || 'Could not summarize that.';
        } else if (tool_used === 'followup_recommendation' && result) {
          assistantText = (result.suggestions || []).join(' • ') || 'No suggestions found.';
        } else {
          assistantText = (result && result.error) || "Sorry, I couldn't process that.";
        }
        state.chatMessages.push({ role: 'assistant', content: assistantText, raw: action.payload });
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        state.chatStatus = 'failed';
        state.error = action.error.message;
        state.chatMessages.push({ role: 'assistant', content: 'Error reaching the AI agent.' });
      })
      .addCase(summarizeVoiceNote.pending, (state) => { state.voiceStatus = 'loading'; })
      .addCase(summarizeVoiceNote.fulfilled, (state, action) => {
        state.voiceStatus = 'succeeded';
        state.form.topics_discussed = action.payload.summary;
      })
      .addCase(summarizeVoiceNote.rejected, (state) => { state.voiceStatus = 'failed'; })
      .addCase(transcribeVoiceNote.pending, (state) => { state.voiceStatus = 'transcribing'; })
      .addCase(transcribeVoiceNote.fulfilled, (state, action) => {
        state.voiceStatus = 'succeeded';
        state.form.topics_discussed = action.payload.summary || action.payload.transcript;
      })
      .addCase(transcribeVoiceNote.rejected, (state) => { state.voiceStatus = 'failed'; })
      .addCase(getFollowupSuggestions.pending, (state) => { state.followupStatus = 'loading'; })
      .addCase(getFollowupSuggestions.fulfilled, (state, action) => {
        state.followupStatus = 'succeeded';
        state.followupSuggestions = action.payload.suggestions || [];
      })
      .addCase(getFollowupSuggestions.rejected, (state) => { state.followupStatus = 'failed'; });
  },
});

export const {
  updateField, fillFormFromAI, loadInteractionIntoForm, resetForm, clearFollowupSuggestions,
} = interactionSlice.actions;
export default interactionSlice.reducer;