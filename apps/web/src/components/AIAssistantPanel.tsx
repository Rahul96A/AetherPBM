import React, { useState } from 'react';
import { 
  Fab, Dialog, DialogTitle, DialogContent, TextField, Button, 
  Box, Typography, Chip, CircularProgress, IconButton, Divider 
} from '@mui/material';
import { SmartToy, Close, Send, AutoAwesome } from '@mui/icons-material';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { askAetherAI, type AIResponse } from '@aether/shared';
import toast from 'react-hot-toast';

export default function AIAssistantPanel() {
  const currentRole = useSelector((s: RootState) => s.app.currentRole);
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<Array<{ q: string; r: AIResponse }>>([]);

  const handleAsk = async () => {
    if (!question.trim()) return;

    setLoading(true);
    try {
      // Production: This would hit a real /api/ai/ask endpoint with RAG + agents
      const response = askAetherAI({ 
        question: question.trim(), 
        role: currentRole,
        context: { screen: window.location.pathname }
      });

      setHistory(prev => [...prev, { q: question.trim(), r: response }].slice(-6));
      setQuestion('');
      toast.success('AI response generated');
    } catch (e) {
      toast.error('AI service temporarily unavailable');
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    "Show high fraud risk claims this week",
    "What are the biggest cost savings opportunities?",
    "Which members are at risk of non-adherence?",
    "Summarize claims performance for the last 7 days",
  ];

  return (
    <>
      <Fab 
        color="primary" 
        aria-label="AI Assistant" 
        onClick={() => setOpen(true)}
        sx={{ 
          position: 'fixed', 
          bottom: 28, 
          right: 28, 
          zIndex: 1300,
          bgcolor: '#0f766e',
          '&:hover': { bgcolor: '#115e59' },
          boxShadow: '0 10px 30px -10px rgb(15 118 110 / 0.5)'
        }}
      >
        <SmartToy />
      </Fab>

      <Dialog 
        open={open} 
        onClose={() => setOpen(false)} 
        maxWidth="md" 
        fullWidth
        PaperProps={{ sx: { borderRadius: 3, minHeight: 520 } }}
      >
        <DialogTitle sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 1.5, 
          bgcolor: '#0f172a', 
          color: '#fff',
          pb: 2
        }}>
          <AutoAwesome /> 
          <span>Aether AI Assistant</span>
          <Chip label={currentRole} size="small" sx={{ ml: 'auto', bgcolor: '#134e4b', color: '#fff' }} />
          <IconButton onClick={() => setOpen(false)} sx={{ color: '#fff' }}>
            <Close />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 0, display: 'flex', flexDirection: 'column' }}>
          {/* Conversation History */}
          <Box sx={{ flex: 1, p: 3, overflowY: 'auto', bgcolor: '#f8fafc', minHeight: 280 }}>
            {history.length === 0 && (
              <Box sx={{ textAlign: 'center', pt: 6, color: 'text.secondary' }}>
                <SmartToy sx={{ fontSize: 48, opacity: 0.2, mb: 1 }} />
                <Typography variant="h6" gutterBottom>Ask anything about your pharmacy benefit program</Typography>
                <Typography variant="body2">Natural language queries • Grounded in real claims, formulary &amp; policy data</Typography>
              </Box>
            )}

            {history.map((item, idx) => (
              <Box key={idx} sx={{ mb: 3.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Box sx={{ 
                    bgcolor: '#0f766e', 
                    color: '#fff', 
                    px: 2.5, py: 1.25, 
                    borderRadius: '16px 16px 4px 16px',
                    maxWidth: '78%'
                  }}>
                    {item.q}
                  </Box>
                </Box>

                <Box sx={{ mt: 1.5, display: 'flex', gap: 1.5 }}>
                  <Box sx={{ 
                    bgcolor: 'white', 
                    border: '1px solid #e2e8f0',
                    px: 2.5, py: 2, 
                    borderRadius: '16px 16px 16px 4px',
                    flex: 1,
                    fontSize: 14,
                    lineHeight: 1.55
                  }}>
                    {item.r.answer}
                    
                    <Box sx={{ mt: 1.5, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      {item.r.sources.map((s, i) => (
                        <Chip key={i} size="small" label={s} variant="outlined" sx={{ fontSize: 10 }} />
                      ))}
                    </Box>

                    {item.r.suggestedActions && (
                      <Box sx={{ mt: 1.5 }}>
                        {item.r.suggestedActions.map((act, i) => (
                          <Button 
                            key={i} 
                            size="small" 
                            variant="text" 
                            sx={{ mr: 1, fontSize: 12, color: '#0f766e' }}
                            onClick={() => toast.success(`Action triggered: ${act}`)}
                          >
                            → {act}
                          </Button>
                        ))}
                      </Box>
                    )}
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>

          {/* Quick Prompts */}
          {history.length < 2 && (
            <Box sx={{ px: 3, pb: 1.5 }}>
              <Typography variant="caption" sx={{ fontWeight: 600, color: '#64748b' }}>QUICK PROMPTS</Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                {quickPrompts.map((p, idx) => (
                  <Chip 
                    key={idx}
                    label={p} 
                    onClick={() => { setQuestion(p); }} 
                    sx={{ cursor: 'pointer', bgcolor: '#f1f5f9' }} 
                  />
                ))}
              </Box>
            </Box>
          )}

          <Divider />

          {/* Input Bar */}
          <Box sx={{ p: 2.5, display: 'flex', gap: 1.5, bgcolor: 'white' }}>
            <TextField
              fullWidth
              placeholder="Ask about claims, costs, members, fraud, adherence, formulary..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
              disabled={loading}
              variant="outlined"
              size="small"
            />
            <Button 
              variant="contained" 
              onClick={handleAsk} 
              disabled={loading || !question.trim()}
              sx={{ px: 3, bgcolor: '#0f766e' }}
            >
              {loading ? <CircularProgress size={22} color="inherit" /> : <Send />}
            </Button>
          </Box>

          <Box sx={{ px: 3, py: 1, fontSize: 10, color: '#64748b', bgcolor: '#f8fafc' }}>
            Responses are grounded using RAG over your tenant's policies, claims, and formulary. All actions are fully auditable.
          </Box>
        </DialogContent>
      </Dialog>
    </>
  );
}
