import React, { useState, useContext } from 'react';
import { 
  Container, 
  Typography, 
  Box, 
  Button, 
  Paper, 
  TextField, 
  Grid, 
  Alert, 
  CircularProgress,
  Card,
  Divider,
  Link,
  alpha,
  useTheme
} from '@mui/material';
import { 
  VerifiedUser as VerifiedUserIcon,
  GppBad as NotVerifiedIcon,
  TaskAlt as VerifyIcon,
  OpenInNew as OpenIcon,
  ErrorOutline as ErrorIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { Web3Context } from '../context/Web3Context';
import { verifyCertificate } from '../utils/api';
import toast from 'react-hot-toast';

const VerifyCertificate = () => {
  const theme = useTheme();
  const { isDeployed, contractAddress: deployedContractAddress } = useContext(Web3Context);
  
  const [formData, setFormData] = useState({
    contract_address: deployedContractAddress || '',
    token_id: '',
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    
    try {
      const data = await verifyCertificate(formData.contract_address, formData.token_id);
      setResult(data);
      toast.success('Verification check complete!');
    } catch (err) {
      console.error('Error verifying certificate:', err);
      setError(err.message || 'Failed to verify certificate.');
      toast.error(err.message || 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };
  
  const truncateAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };
  
  const ResultCard = ({ result }) => {
    if (!result) return null;
    
    const isVerified = result.verified;
    
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card sx={{ mt: 4, p: 3, borderTop: 5, borderColor: isVerified ? 'success.main' : 'error.main' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            {isVerified ? (
              <VerifiedUserIcon color="success" sx={{ fontSize: 40, mr: 2 }} />
            ) : (
              <NotVerifiedIcon color="error" sx={{ fontSize: 40, mr: 2 }} />
            )}
            <Typography variant="h5" component="h2" color={isVerified ? 'success.main' : 'error.main'}>
              {isVerified ? 'Certificate Verified' : 'Verification Failed'}
            </Typography>
          </Box>
          <Divider sx={{ mb: 2 }} />
          
          {isVerified ? (
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="body1">
                  This certificate was authentically issued by <strong>{result.issuerName}</strong>.
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Course</Typography>
                <Typography variant="body1">{result.details.course_name}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Recipient</Typography>
                <Typography variant="body1">{result.details.recipient_name}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Issue Date</Typography>
                <Typography variant="body1">{new Date(result.details.issue_date).toLocaleDateString()}</Typography>
              </Grid>
               <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Token ID</Typography>
                <Typography variant="body1">#{result.details.id}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary">Owner Address</Typography>
                <Typography variant="body1" fontFamily="monospace">{result.details.owner}</Typography>
              </Grid>
              <Grid item xs={12}>
                 <Link href={result.details.token_uri.replace('ipfs://', 'https://ipfs.io/ipfs/')} target="_blank" rel="noopener noreferrer" sx={{ display: 'inline-flex', alignItems: 'center' }}>
                    View Metadata <OpenIcon fontSize="small" sx={{ ml: 0.5 }} />
                  </Link>
              </Grid>
            </Grid>
          ) : (
            <Typography color="error.dark">{result.reason}</Typography>
          )}
        </Card>
      </motion.div>
    );
  };

  return (
    <Container maxWidth="md">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Paper elevation={3} sx={{ p: 4, mt: 4, borderRadius: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <VerifyIcon sx={{ mr: 2, color: 'primary.main', fontSize: 30 }} />
            <Typography variant="h4" component="h1">
              Verify a Certificate
            </Typography>
          </Box>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Enter the certificate's contract address and token ID to verify its authenticity on the blockchain.
          </Typography>
          
          {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
          
          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  label="Contract Address"
                  name="contract_address"
                  value={formData.contract_address}
                  onChange={handleInputChange}
                  fullWidth
                  required
                  disabled={loading}
                  placeholder="0x..."
                  helperText={!isDeployed ? "Connect your wallet to pre-fill the contract address." : "This is the address of the main NFT contract."}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Token ID"
                  name="token_id"
                  type="number"
                  value={formData.token_id}
                  onChange={handleInputChange}
                  fullWidth
                  required
                  disabled={loading}
                  placeholder="e.g., 1"
                  helperText="The unique ID of the NFT certificate."
                />
              </Grid>
              <Grid item xs={12} sx={{ textAlign: 'right' }}>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  size="large"
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={24} color="inherit" /> : <VerifyIcon />}
                >
                  {loading ? 'Verifying...' : 'Verify'}
                </Button>
              </Grid>
            </Grid>
          </form>
          
          {result && <ResultCard result={result} />}
          
        </Paper>
      </motion.div>
    </Container>
  );
};

export default VerifyCertificate;