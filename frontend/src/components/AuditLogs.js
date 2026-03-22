import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  CircularProgress,
  Alert
} from '@mui/material';
import axios from 'axios';

const AuditLogs = () => {
  const { id } = useParams();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await axios.get(`http://localhost:8000/audit-logs/${id}`);
        setLogs(response.data);
      } catch (err) {
        setError('Failed to fetch audit logs');
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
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
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">
          Audit Trail - Workflow ID: {id}
        </Typography>
        <Button variant="outlined" component={Link} to={`/workflow/${id}`}>
          Back to Workflow
        </Button>
      </Box>

      <Card elevation={3}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Decision Reasoning Logs
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Every AI decision is logged with reasoning, confidence, and context for complete transparency.
          </Typography>

          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Timestamp</strong></TableCell>
                  <TableCell><strong>Step</strong></TableCell>
                  <TableCell><strong>Reason</strong></TableCell>
                  <TableCell><strong>Confidence</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {logs.length > 0 ? logs.map((log, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      {new Date(log.timestamp).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={log.step}
                        color="primary"
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{log.reason}</TableCell>
                    <TableCell>
                      <Chip
                        label={`${log.confidence} confidence`}
                        color={parseInt(log.confidence) > 80 ? 'success' : 'warning'}
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      No audit logs available yet. The workflow may still be in progress.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Card elevation={3} sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Explainability Features
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            <Chip label="📊 Decision Context" color="info" variant="outlined" />
            <Chip label="🎯 Confidence Scoring" color="info" variant="outlined" />
            <Chip label="⏰ Timestamp Tracking" color="info" variant="outlined" />
            <Chip label="🔍 Step-by-Step Reasoning" color="info" variant="outlined" />
            <Chip label="🛡️ Tamper-Proof Logs" color="info" variant="outlined" />
          </Box>
          <Typography variant="body2" sx={{ mt: 2 }}>
            <strong>Compliance:</strong> All decisions are auditable for regulatory requirements.
            <br />
            <strong>Debugging:</strong> Complete trail for troubleshooting workflow issues.
            <br />
            <strong>Learning:</strong> Historical data improves future AI decisions.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default AuditLogs;