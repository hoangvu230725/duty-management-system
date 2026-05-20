import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Paper,
  Typography,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack
} from '@mui/material';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';

// project imports
import MainCard from 'components/MainCard';
import dashboardService from 'api/dashboardService';

// icons
import {
  ReloadOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  UserOutlined
} from '@ant-design/icons';

// ==============================|| ADMIN DASHBOARD ||============================== //

export default function Dashboard() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [statistics, setStatistics] = useState(null);

  // Filters
  const [dateFrom, setDateFrom] = useState(null);
  const [dateTo, setDateTo] = useState(null);
  const [timePeriod, setTimePeriod] = useState('day');

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = {
        date_from: dateFrom ? dayjs(dateFrom).format('YYYY-MM-DD') : undefined,
        date_to: dateTo ? dayjs(dateTo).format('YYYY-MM-DD') : undefined,
        time_period: timePeriod
      };

      const response = await dashboardService.getStatistics(params);

      if (response.success) {
        setStatistics(response.data);
      } else {
        setError(response.message || 'Không thể tải dữ liệu thống kê');
      }
    } catch (err) {
      console.error('Error loading statistics:', err);
      setError('Không thể tải dữ liệu thống kê, vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    loadStatistics();
  };

  const handleApplyFilters = () => {
    loadStatistics();
  };

  const StatCard = ({ title, value, icon: Icon, color = 'primary', subtitle }) => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h6" color="textSecondary">
              {title}
            </Typography>
            <Icon style={{ fontSize: 32, color: color === 'success' ? '#52c41a' : color === 'error' ? '#ff4d4f' : color === 'warning' ? '#faad14' : '#1890ff' }} />
          </Stack>
          <Typography variant="h3" component="div">
            {value}
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="textSecondary">
              {subtitle}
            </Typography>
          )}
        </Stack>
      </CardContent>
    </Card>
  );

  if (loading && !statistics) {
    return (
      <MainCard title="Dashboard">
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </MainCard>
    );
  }

  return (
    <MainCard
      title="Dashboard - Thống kê tổng quan"
      secondary={
        <Button
          startIcon={<ReloadOutlined />}
          onClick={handleRefresh}
          variant="outlined"
          size="small"
          disabled={loading}
        >
          Làm mới
        </Button>
      }
    >
      <Stack spacing={3}>
        {/* Filters */}
        <Paper sx={{ p: 2 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                label="Từ ngày"
                value={dateFrom}
                onChange={setDateFrom}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    size: 'small'
                  }
                }}
              />
            </LocalizationProvider>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                label="Đến ngày"
                value={dateTo}
                onChange={setDateTo}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    size: 'small'
                  }
                }}
              />
            </LocalizationProvider>
            <FormControl fullWidth size="small">
              <InputLabel>Chu kỳ thống kê</InputLabel>
              <Select
                value={timePeriod}
                label="Chu kỳ thống kê"
                onChange={(e) => setTimePeriod(e.target.value)}
              >
                <MenuItem value="day">Theo ngày</MenuItem>
                <MenuItem value="week">Theo tuần</MenuItem>
                <MenuItem value="month">Theo tháng</MenuItem>
              </Select>
            </FormControl>
            <Button
              variant="contained"
              onClick={handleApplyFilters}
              disabled={loading}
              sx={{ minWidth: 150 }}
            >
              Áp dụng lọc
            </Button>
          </Stack>
        </Paper>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* No Data Alert */}
        {statistics && statistics.summary.totalAppointments === 0 && !error && (
          <Alert severity="info">
            Không có dữ liệu thống kê trong khoảng thời gian này.
          </Alert>
        )}

        {/* Summary Statistics */}
        {statistics && (
          <>
            <Typography variant="h5" gutterBottom sx={{ mt: 2 }}>
              Thống kê lịch hẹn
            </Typography>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ flexWrap: 'wrap' }}>
              <Box sx={{ flex: '1 1 calc(25% - 16px)', minWidth: 200 }}>
                <StatCard
                  title="Tổng lịch hẹn"
                  value={statistics.summary.totalAppointments}
                  icon={TeamOutlined}
                  color="primary"
                />
              </Box>

              <Box sx={{ flex: '1 1 calc(25% - 16px)', minWidth: 200 }}>
                <StatCard
                  title="Đã hoàn thành"
                  value={statistics.summary.confirmedAppointments}
                  icon={CheckCircleOutlined}
                  color="success"
                  subtitle={`${statistics.summary.confirmationRate}% tổng số`}
                />
              </Box>

              <Box sx={{ flex: '1 1 calc(25% - 16px)', minWidth: 200 }}>
                <StatCard
                  title="Đã hủy"
                  value={statistics.summary.cancelledAppointments}
                  icon={CloseCircleOutlined}
                  color="error"
                  subtitle={`${statistics.summary.cancellationRate}% tổng số`}
                />
              </Box>

              <Box sx={{ flex: '1 1 calc(25% - 16px)', minWidth: 200 }}>
                <StatCard
                  title="Đang trực"
                  value={statistics.summary.pendingAppointments}
                  icon={ClockCircleOutlined}
                  color="warning"
                />
              </Box>
            </Stack>

            {/* User Statistics */}
            <Typography variant="h5" gutterBottom sx={{ mt: 4 }}>
              Thống kê người dùng
            </Typography>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ flexWrap: 'wrap' }}>
              <Box sx={{ flex: '1 1 calc(25% - 16px)', minWidth: 200 }}>
                <StatCard
                  title="Tổng người dùng"
                  value={statistics.summary.totalUsers}
                  icon={UserOutlined}
                  color="primary"
                />
              </Box>

              <Box sx={{ flex: '1 1 calc(25% - 16px)', minWidth: 200 }}>
                <StatCard
                  title="Sinh viên"
                  value={statistics.summary.students}
                  icon={UserOutlined}
                  color="success"
                />
              </Box>

              <Box sx={{ flex: '1 1 calc(25% - 16px)', minWidth: 200 }}>
                <StatCard
                  title="Giảng viên"
                  value={statistics.summary.teachers}
                  icon={UserOutlined}
                  color="warning"
                />
              </Box>

              <Box sx={{ flex: '1 1 calc(25% - 16px)', minWidth: 200 }}>
                <StatCard
                  title="Admin"
                  value={statistics.summary.admins}
                  icon={UserOutlined}
                  color="error"
                />
              </Box>
            </Stack>

            {/* Top Lecturers */}
            {statistics.topLecturers && statistics.topLecturers.length > 0 && (
              <Stack spacing={2} sx={{ mt: 4 }}>
                <Typography variant="h5" gutterBottom>
                  Top giảng viên có nhiều lịch hẹn nhất
                </Typography>
                <Paper sx={{ p: 2 }}>
                  <Stack spacing={2}>
                    {statistics.topLecturers.map((lecturer, index) => (
                      <Box
                        key={lecturer.lecturerId}
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          p: 1,
                          bgcolor: index < 3 ? 'action.hover' : 'transparent',
                          borderRadius: 1
                        }}
                      >
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Typography variant="h6" color="primary">
                            #{index + 1}
                          </Typography>
                          <Typography variant="body1">
                            {lecturer.lecturerName}
                          </Typography>
                        </Stack>
                        <Typography variant="h6" color="textSecondary">
                          {lecturer.appointmentCount} lịch hẹn
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                </Paper>
              </Stack>
            )}

            {/* Department Cancellation Rate */}
            {statistics.departmentCancellationRate && statistics.departmentCancellationRate.length > 0 && (
              <Stack spacing={2} sx={{ mt: 4 }}>
                <Typography variant="h5" gutterBottom>
                  Tỷ lệ hủy theo khoa
                </Typography>
                <Paper sx={{ p: 2 }}>
                  <Stack spacing={2}>
                    {statistics.departmentCancellationRate.map((dept) => (
                      <Box
                        key={dept.departmentId}
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          p: 1,
                          borderRadius: 1
                        }}
                      >
                        <Stack>
                          <Typography variant="body1" fontWeight="medium">
                            {dept.departmentName}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {dept.totalAppointments} lịch hẹn | {dept.cancelledAppointments} đã hủy
                          </Typography>
                        </Stack>
                        <Typography
                          variant="h6"
                          color={dept.cancellationRate > 20 ? 'error' : dept.cancellationRate > 10 ? 'warning' : 'success'}
                        >
                          {dept.cancellationRate}%
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                </Paper>
              </Stack>
            )}
          </>
        )}
      </Stack>
    </MainCard>
  );
}
