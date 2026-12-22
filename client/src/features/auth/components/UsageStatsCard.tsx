import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';

import { useAuthContext } from '@features/auth/context/AuthContext';

export const UsageStatsCard = (): JSX.Element => {
    const { user } = useAuthContext();

    if (!user) return <Box />;

    return (
        <Card variant="outlined">
            <CardContent>
                <Typography variant="h6" gutterBottom>
                    Usage Statistics
                </Typography>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                    <Grid item xs={6} sm={3}>
                        <Typography variant="body2" color="text.secondary">
                            Subscription Tier
                        </Typography>
                        <Typography variant="h6" sx={{ textTransform: 'capitalize' }}>
                            {user.subscriptionTier || 'Free'}
                        </Typography>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                        <Typography variant="body2" color="text.secondary">
                            Documents Uploaded
                        </Typography>
                        <Typography variant="h6">
                            {user.documentsUploaded || 0}
                        </Typography>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                        <Typography variant="body2" color="text.secondary">
                            Queries Executed
                        </Typography>
                        <Typography variant="h6">
                            {user.queriesExecuted || 0}
                        </Typography>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                        <Typography variant="body2" color="text.secondary">
                            Drafts Generated
                        </Typography>
                        <Typography variant="h6">
                            {user.draftsGenerated || 0}
                        </Typography>
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
};
