import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Stepper,
  Step,
  StepLabel,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Grid,
  Paper
} from '@mui/material';
import axios from 'axios';

const steps = [
  'Invoice Submission',
  'Parsing & Validation',
  'Approval Routing',
  'Payment Processing',
  'Ledger Update',
  'Vendor Notification'
];

const WorkflowMonitor = () => {
  const { id } = useParams();
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await axios.get(`http://localhost:8000/workflow-status/${id}`);
        setStatus(response.data);
        // Mock progress based on current_step
        const stepIndex = steps.findIndex(step =>
          step.toLowerCase().includes(response.data.current_step.toLowerCase().split('_')[0])
        );
        setActiveStep(stepIndex >= 0 ? stepIndex : 0);
      } catch (err) {
        setError('Failed to fetch workflow status');
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 5000); // Poll every 5 seconds

    return () => clearInterval(interval);
  }, [id]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Workflow Monitor - ID: {id}
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card elevation={3}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Workflow Progress
              </Typography>
              <Stepper activeStep={activeStep} orientation="vertical">
                {steps.map((label, index) => (
                  <Step key={label}>
                    <StepLabel>
                      {label}
                      {index < activeStep && (
                        <Chip
                          label="✓ Completed"
                          color="success"
                          size="small"
                          sx={{ ml: 1 }}
                        />
                      )}
                      {index === activeStep && status?.status === 'running' && (
                        <Chip
                          label="⟳ In Progress"
                          color="primary"
                          size="small"
                          sx={{ ml: 1 }}
                        />
                      )}
                    </StepLabel>
                  </Step>
                ))}
              </Stepper>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card elevation={3}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Workflow Status
              </Typography>
              <Paper sx={{ p: 2, mb: 2, bgcolor: status?.status === 'running' ? 'primary.light' : 'success.light' }}>
                <Typography variant="body1">
                  <strong>Status:</strong> {status?.status || 'Unknown'}
                </Typography>
                <Typography variant="body1">
                  <strong>Current Step:</strong> {status?.current_step || 'Unknown'}
                </Typography>
              </Paper>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Button
                  variant="outlined"
                  component={Link}
                  to={`/audit/${id}`}
                  fullWidth
                >
                  View Audit Logs
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => window.location.reload()}
                  fullWidth
                >
                  Refresh Status
                </Button>
              </Box>
            </CardContent>
          </Card>

          <Card elevation={3} sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                AI Agent Activity
              </Typography>
              <Typography variant="body2" color="text.secondary">
                • Context Agent: Retrieving vendor history
              </Typography>
              <Typography variant="body2" color="text.secondary">
                • Decision Agent: Evaluating approval criteria
              </Typography>
              <Typography variant="body2" color="text.secondary">
                • Action Agent: Executing payment processing
              </Typography>
              <Typography variant="body2" color="text.secondary">
                • Verification Agent: Validating each step
              </Typography>
              <Typography variant="body2" color="text.secondary">
                • Recovery Agent: Monitoring for failures
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default WorkflowMonitor;