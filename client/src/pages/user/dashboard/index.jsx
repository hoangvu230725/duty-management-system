// material-ui
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';

// project imports
import MainCard from 'components/MainCard';
import AnalyticEcommerce from 'components/cards/statistics/AnalyticEcommerce';

// ==============================|| USER DASHBOARD ||============================== //

export default function UserDashboard() {
  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      {/* row 1 */}
      <Grid sx={{ mb: -2.25 }} size={12}>
        <Typography variant="h5">User Dashboard</Typography>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
        <AnalyticEcommerce title="My Duties" count="12" percentage={10} color="success" extra="2" />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
        <AnalyticEcommerce title="Upcoming Shifts" count="5" percentage={0} extra="0" />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
        <AnalyticEcommerce title="Completed" count="45" percentage={15} color="success" extra="8" />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
        <AnalyticEcommerce title="Pending Approval" count="3" percentage={5} color="warning" extra="1" />
      </Grid>

      {/* row 2 */}
      <Grid size={12}>
        <MainCard>
          <Typography variant="h6">My Schedule</Typography>
          <Typography variant="body2" sx={{ mt: 2 }}>
            Welcome to your duty management dashboard
          </Typography>
        </MainCard>
      </Grid>
    </Grid>
  );
}
