import React from 'react';
import { Modal, Box, Typography, Button, List, ListItem, ListItemIcon, ListItemText } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useNavigate } from 'react-router-dom';

interface SubscriptionModalProps {
    open: boolean;
    onClose: () => void;
}

const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ open, onClose }) => {
    const navigate = useNavigate();

    const handleUpgradeClick = () => {
        onClose();
        navigate('/pricing');
    };

    return (
        <Modal open={open} onClose={onClose}>
            <Box sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: 400,
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: 4,
                borderRadius: 2,
                outline: 'none'
            }}>
                <Typography variant="h5" component="h2" gutterBottom textAlign="center" fontWeight="bold">
                    Upgrade to Premium
                </Typography>

                <Typography variant="body1" sx={{ mt: 2, mb: 3 }} textAlign="center" color="text.secondary">
                    You have reached your free search limit. Upgrade to continue searching without limits.
                </Typography>

                <List>
                    <ListItem>
                        <ListItemIcon><CheckCircleIcon color="primary" /></ListItemIcon>
                        <ListItemText primary="Unlimited Searches" />
                    </ListItem>
                    <ListItem>
                        <ListItemIcon><CheckCircleIcon color="primary" /></ListItemIcon>
                        <ListItemText primary="Advanced Filters" />
                    </ListItem>
                    <ListItem>
                        <ListItemIcon><CheckCircleIcon color="primary" /></ListItemIcon>
                        <ListItemText primary="Priority Support" />
                    </ListItem>
                </List>

                <Button
                    variant="contained"
                    fullWidth
                    size="large"
                    onClick={handleUpgradeClick}
                    sx={{ mt: 3 }}
                >
                    View Plans & Upgrade
                </Button>
            </Box>
        </Modal>
    );
};

export default SubscriptionModal;
