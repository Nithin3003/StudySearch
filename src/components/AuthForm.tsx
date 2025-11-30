import { useState } from 'react';
import { useAuth } from '../lib/auth-context';
import { Button, Paper, Typography, Alert } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import { useNavigate, useLocation } from 'react-router-dom';

export default function AuthForm() {
    const { signInWithGoogle } = useAuth();
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from?.pathname || "/";

    const handleGoogleSignIn = async () => {
        try {
            await signInWithGoogle();
            navigate(from, { replace: true });
        } catch (err: any) {
            setError(err.message || 'Failed to sign in');
        }
    };

    return (
        <Paper elevation={3} sx={{ p: 4, maxWidth: 400, mx: 'auto', mt: 8, textAlign: 'center' }}>
            <Typography variant="h5" component="h1" gutterBottom>
                Welcome to SearchCenter
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Sign in to continue
            </Typography>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <Button
                variant="outlined"
                startIcon={<GoogleIcon />}
                fullWidth
                onClick={handleGoogleSignIn}
                sx={{ mb: 2 }}
            >
                Sign in with Google
            </Button>
        </Paper>
    );
}
