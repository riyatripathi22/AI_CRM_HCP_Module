import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Paper, Typography, Box, TextField, Button, CircularProgress,
  Chip, Card, CardContent, Divider,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import { sendChatMessage, fillFormFromAI } from '../redux/interactionSlice';

function AIChatPanel() {
  const dispatch = useDispatch();
  const { chatMessages, chatStatus } = useSelector((state) => state.interaction);
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim()) return;
    dispatch(sendChatMessage(input.trim()));
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFillForm = (result) => {
    dispatch(fillFormFromAI(result));
  };

  return (
    <Paper
      elevation={1}
      sx={{
        height: { xs: 'auto', md: 'calc(100vh - 220px)' },
        minHeight: 500,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box sx={{ p: 2, borderBottom: '1px solid #eee' }}>
        <Typography variant="subtitle1" fontWeight={600}>AI Assistant</Typography>
        <Typography variant="caption" color="text.secondary">Log interaction via chat</Typography>
      </Box>

      <Box sx={{ flex: 1, overflowY: 'auto', px: 2, py: 2 }}>
        {chatMessages.length === 0 && (
          <Box sx={{ textAlign: 'center', color: 'text.secondary', mt: 4 }}>
            <Typography variant="body2" sx={{ mb: 1 }}>Describe an interaction and I'll fill the form for you.</Typography>
            <Typography variant="caption" sx={{ fontStyle: 'italic' }}>
              Try: "Met Dr. Smith yesterday, discussed Product X efficacy, positive sentiment, shared brochure"
            </Typography>
          </Box>
        )}

        {chatMessages.map((msg, idx) => {
          if (msg.role === 'user') {
            return (
              <Box key={idx} sx={{ mb: 2 }}>
                <Typography variant="caption" fontWeight={600} sx={{ display: 'block', mb: 0.5 }}>
                  👤 You
                </Typography>
                <Box sx={{ px: 2, py: 1, borderRadius: 2, bgcolor: 'primary.main', color: 'primary.contrastText', display: 'inline-block', maxWidth: '90%' }}>
                  <Typography variant="body2">{msg.content}</Typography>
                </Box>
              </Box>
            );
          }

          const raw = msg.raw;
          const isLogResult = raw?.tool_used === 'log_interaction' && raw?.result && !raw.result.error;
          const result = raw?.result;

          return (
            <Box key={idx} sx={{ mb: 2 }}>
              <Typography variant="caption" fontWeight={600} sx={{ display: 'block', mb: 0.5 }}>
                🤖 AI
              </Typography>

              {isLogResult ? (
                <Card variant="outlined" sx={{ bgcolor: '#fafbff' }}>
                  <CardContent>
                    <Typography variant="body2" fontWeight={600} sx={{ mb: 1.5 }}>
                      {msg.content}
                    </Typography>

                    <Typography variant="body2"><strong>Doctor:</strong> {result.hcp_name || '—'}</Typography>
                    <Box sx={{ my: 0.5, display: 'flex', gap: 1, alignItems: 'center' }}>
                      <Typography variant="body2" component="span"><strong>Sentiment:</strong> </Typography>
                      <Chip
                        size="small"
                        label={
                          result.sentiment === 'Positive' ? '🟢 Positive'
                          : result.sentiment === 'Negative' ? '🔴 Negative' : '🟡 Neutral'
                        }
                        color={
                          result.sentiment === 'Positive' ? 'success'
                          : result.sentiment === 'Negative' ? 'error' : 'default'
                        }
                      />
                      {result.engagement_score && (
                        <Chip
                          size="small" variant="outlined"
                          label={`Engagement: ${result.engagement_score.score}% (${result.engagement_score.label})`}
                        />
                      )}
                    </Box>
                    <Typography variant="body2" sx={{ mb: 1.5 }}>
                      <strong>Topics:</strong> {result.ai_summary || result.topics_discussed || '—'}
                    </Typography>

                    {result.ai_follow_up_suggestions && result.ai_follow_up_suggestions.length > 0 && (
                      <>
                        <Divider sx={{ my: 1 }} />
                        <Typography variant="body2" fontWeight={600} sx={{ mb: 0.5 }}>📋 Next Best Action:</Typography>
                        {result.ai_follow_up_suggestions.map((s, i) => (
                          <Typography key={i} variant="body2">✔ {s}</Typography>
                        ))}
                      </>
                    )}

                    <Button
                      size="small" variant="contained" sx={{ mt: 2 }}
                      onClick={() => handleFillForm(result)}
                    >
                      Fill Form
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <Box sx={{ px: 2, py: 1, borderRadius: 2, bgcolor: 'grey.100', display: 'inline-block', maxWidth: '90%' }}>
                  <Typography variant="body2">{msg.content}</Typography>
                </Box>
              )}
            </Box>
          );
        })}

        {chatStatus === 'loading' && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
            <CircularProgress size={16} />
            <Typography variant="caption" color="text.secondary">Thinking... ⏳</Typography>
          </Box>
        )}
      </Box>

      <Box sx={{ p: 2, borderTop: '1px solid #eee', flexShrink: 0 }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            fullWidth multiline maxRows={3} size="small"
            placeholder="Describe the interaction..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
          />
          <Button
            variant="contained" onClick={handleSend} disabled={chatStatus === 'loading'}
            endIcon={<SendIcon />} sx={{ whiteSpace: 'nowrap' }}
          >
            Send
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}

export default AIChatPanel;