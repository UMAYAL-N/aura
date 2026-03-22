 import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  LinearProgress,
  Alert,
  Paper,
  Grid,
  Chip
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import axios from 'axios';

const Dashboard = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [workflowId, setWorkflowId] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
    setError(null);
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post('http://localhost:8000/upload-invoice', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setWorkflowId(response.data.workflow_id);
      setTimeout(() => {
        navigate(`/workflow/${response.data.workflow_id}`);
      }, 2000);
    } catch (err) {
      const errorMsg = err.response && err.response.data && err.response.data.detail 
        ? err.response.data.detail 
        : (err.message || 'Failed to upload invoice. Please try again.');
      setError(errorMsg);
      console.error('Upload error:', err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Procurement-to-Payment (P2P) Autonomous Pipeline
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card elevation={3}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Upload Invoice
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Upload an invoice to start the autonomous workflow. AURA will handle parsing, validation, approval, payment, and notification automatically.
              </Typography>

              <Box sx={{ mb: 2 }}>
                <input
                  accept=".pdf,.jpg,.png"
                  style={{ display: 'none' }}
                  id="invoice-file"
                  type="file"
                  onChange={handleFileChange}
                />
                <label htmlFor="invoice-file">
                  <Button
                    variant="outlined"
                    component="span"
                    startIcon={<CloudUploadIcon />}
                    fullWidth
                  >
                    Choose Invoice File
                  </Button>
                </label>
              </Box>

              {file && (
                <Paper sx={{ p: 1, mb: 2, bgcolor: 'grey.100' }}>
                  <Typography variant="body2">
                    Selected: {file.name}
                  </Typography>
                </Paper>
              )}

              <Button
                variant="contained"
                onClick={handleUpload}
                disabled={!file || uploading}
                fullWidth
                size="large"
              >
                {uploading ? 'Starting Workflow...' : 'Start Autonomous Workflow'}
              </Button>

              {uploading && <LinearProgress sx={{ mt: 2 }} />}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card elevation={3}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Workflow Features
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                <Chip label="🤖 AI-Powered Parsing" color="primary" variant="outlined" />
                <Chip label="✅ Intelligent Validation" color="primary" variant="outlined" />
                <Chip label="🎯 Smart Approval Routing" color="primary" variant="outlined" />
                <Chip label="💰 Automated Payment" color="primary" variant="outlined" />
                <Chip label="📊 Ledger Updates" color="primary" variant="outlined" />
                <Chip label="📧 Vendor Notifications" color="primary" variant="outlined" />
                <Chip label="🔄 Self-Healing Recovery" color="secondary" variant="outlined" />
                <Chip label="📝 Audit Trail" color="secondary" variant="outlined" />
              </Box>

              <Typography variant="body2" sx={{ mt: 2 }}>
                <strong>Autonomy Level:</strong> 95% - Minimal human intervention required
              </Typography>
              <Typography variant="body2">
                <strong>Error Recovery:</strong> Multi-strategy AI-driven healing
              </Typography>
              <Typography variant="body2">
                <strong>Auditability:</strong> Complete decision reasoning logs
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      {workflowId && (
        <Alert severity="success" sx={{ mt: 2 }}>
          Workflow started successfully! ID: {workflowId}
        </Alert>
      )}
    </Box>
  );
};

export default Dashboard;
