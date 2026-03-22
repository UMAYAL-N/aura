import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Dashboard from './components/Dashboard';
import WorkflowMonitor from './components/WorkflowMonitor';
import AuditLogs from './components/AuditLogs';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#f5f5f5',
    },
  },
  typography: {
    h4: {
      fontWeight: 600,
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Container maxWidth="lg">
          <Box sx={{ my: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom align="center" color="primary">
              🚀 AURA — Autonomous Workflow Reasoning Agents
            </Typography>
            <Typography variant="subtitle1" align="center" color="text.secondary" sx={{ mb: 4 }}>
              "An AI system that doesn't just automate workflows — it owns them, monitors them, and heals them."
            </Typography>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/workflow/:id" element={<WorkflowMonitor />} />
              <Route path="/audit/:id" element={<AuditLogs />} />
            </Routes>
          </Box>
        </Container>
      </Router>
    </ThemeProvider>
  );
}

export default App;
