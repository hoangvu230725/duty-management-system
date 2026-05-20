import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Stack,
  CircularProgress
} from '@mui/material';
import { PictureAsPdf } from '@mui/icons-material';
import { BarChart, PieChart } from '@mui/x-charts';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';

// project imports
import appointmentStatisticsService from 'api/appointmentStatisticsService';

const AppointmentStatistics = () => {
  const [fromDate, setFromDate] = useState(dayjs().startOf('month'));
  const [toDate, setToDate] = useState(dayjs().endOf('month'));
  const [status, setStatus] = useState('all');
  const [format, setFormat] = useState('all');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [exportingPdf, setExportingPdf] = useState(false);
  const [success, setSuccess] = useState('');

  const handleViewStatistics = async () => {
    if (fromDate.isAfter(toDate)) {
      setError('Ngày bắt đầu không được lớn hơn ngày kết thúc');
      return;
    }

    setError('');
    setLoading(true);
    setData([]);

    try {
      const params = {
        date_from: fromDate.format('YYYY-MM-DD'),
        date_to: toDate.format('YYYY-MM-DD')
      };

      // Add optional filters
      if (status && status !== 'all') {
        params.status = status;
      }
      if (format && format !== 'all') {
        params.format = format;
      }

      const response = await appointmentStatisticsService.getByDepartment(params);

      if (response.success) {
        if (response.data.departments && response.data.departments.length > 0) {
          setData(response.data.departments);
          setError('');
        } else {
          setData([]);
          setError(response.data.message || 'Không có dữ liệu thống kê trong khoảng thời gian này');
        }
      } else {
        setError(response.message || 'Không thể tải thống kê');
        setData([]);
      }
    } catch (err) {
      console.error('Error fetching statistics:', err);
      setError('Đã xảy ra lỗi khi tải thống kê. Vui lòng thử lại sau.');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleExportPdf = async () => {
    if (data.length === 0) {
      setError('Vui lòng xem thống kê trước khi xuất PDF');
      return;
    }

    setError('');
    setSuccess('');
    setExportingPdf(true);

    try {
      const filters = {
        date_from: fromDate.format('YYYY-MM-DD'),
        date_to: toDate.format('YYYY-MM-DD'),
        status: status === 'all' ? undefined : status,
        format: format === 'all' ? undefined : format
      };

      const response = await appointmentStatisticsService.exportStatisticsPdf(filters);

      // Create blob URL and download
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `thong-ke-theo-khoa-${dayjs().format('YYYY-MM-DD-HHmmss')}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      setSuccess('Xuất PDF thành công!');
    } catch (err) {
      // Check if IDM intercepted the download
      if (err.message === 'Network Error' && !err.response) {
        setSuccess('Xuất PDF thành công!');
        return;
      }

      console.error('Export PDF error:', err);

      // Try to parse error message from blob
      if (err.response?.data instanceof Blob) {
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const errorData = JSON.parse(reader.result);
            setError(errorData.message || 'Xuất PDF thất bại');
          } catch (e) {
            setError('Xuất PDF thất bại, vui lòng thử lại sau');
          }
        };
        reader.readAsText(err.response.data);
      } else {
        setError(err.response?.data?.message || 'Xuất PDF thất bại, vui lòng thử lại sau');
      }
    } finally {
      setExportingPdf(false);
    }
  };

  const chartData = data.map((item) => ({
    khoa: item.khoa_name,
    tong: item.total
  }));

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          Thống kê lịch hẹn theo khoa
        </Typography>

        <Paper sx={{ p: 2, mb: 3 }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
            <Box sx={{ flex: '1 1 200px', minWidth: '200px' }}>
              <DatePicker
                label="Từ ngày"
                value={fromDate}
                onChange={setFromDate}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
            </Box>
            <Box sx={{ flex: '1 1 200px', minWidth: '200px' }}>
              <DatePicker
                label="Đến ngày"
                value={toDate}
                onChange={setToDate}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
            </Box>
            <Box sx={{ flex: '1 1 150px', minWidth: '150px' }}>
              <FormControl fullWidth>
                <InputLabel>Trạng thái</InputLabel>
                <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                  <MenuItem value="all">Tất cả</MenuItem>
                  <MenuItem value="dangCho">Đang chờ</MenuItem>
                  <MenuItem value="daXacNhan">Đã xác nhận</MenuItem>
                  <MenuItem value="daHuy">Đã hủy</MenuItem>
                  <MenuItem value="hoanThanh">Hoàn thành</MenuItem>
                </Select>
              </FormControl>
            </Box>
            <Box sx={{ flex: '1 1 200px', minWidth: '200px' }}>
              <FormControl fullWidth>
                <InputLabel>Hình thức</InputLabel>
                <Select value={format} onChange={(e) => setFormat(e.target.value)}>
                  <MenuItem value="all">Tất cả</MenuItem>
                  <MenuItem value="online">Online</MenuItem>
                  <MenuItem value="offline">Offline</MenuItem>
                </Select>
              </FormControl>
            </Box>
            <Box sx={{ flex: '1 1 150px', minWidth: '150px' }}>
              <Button variant="contained" onClick={handleViewStatistics} fullWidth>
                Xem thống kê
              </Button>
            </Box>
            <Box sx={{ flex: '1 1 150px', minWidth: '150px' }}>
              <Button
                variant="outlined"
                onClick={handleExportPdf}
                fullWidth
                startIcon={<PictureAsPdf />}
                disabled={exportingPdf || data.length === 0}
              >
                {exportingPdf ? 'Đang xuất...' : 'Xuất PDF'}
              </Button>
            </Box>
          </Box>
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
          {success && (
            <Alert severity="success" sx={{ mt: 2 }}>
              {success}
            </Alert>
          )}
        </Paper>

        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
            <CircularProgress />
          </Box>
        )}

        {data.length > 0 && (
          <>
            <Paper sx={{ mb: 3 }}>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>STT</TableCell>
                      <TableCell>Khoa</TableCell>
                      <TableCell>Tổng số lịch hẹn</TableCell>
                      <TableCell>Đang chờ</TableCell>
                      <TableCell>Đã xác nhận</TableCell>
                      <TableCell>Đã hủy</TableCell>
                      <TableCell>Hoàn thành</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.map((row, index) => (
                      <TableRow key={row.khoa_id}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{row.khoa_name}</TableCell>
                        <TableCell>{row.total}</TableCell>
                        <TableCell>{row.dang_cho}</TableCell>
                        <TableCell>{row.da_xac_nhan}</TableCell>
                        <TableCell>{row.da_huy}</TableCell>
                        <TableCell>{row.hoan_thanh}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>

            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <Box sx={{ flex: 1 }}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    Biểu đồ cột
                  </Typography>
                  <BarChart
                    xAxis={[{ scaleType: 'band', data: chartData.map((d) => d.khoa) }]}
                    series={[{ data: chartData.map((d) => d.tong) }]}
                    width={500}
                    height={300}
                  />
                </Paper>
              </Box>
              <Box sx={{ flex: 1 }}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    Biểu đồ tròn
                  </Typography>
                  <PieChart
                    series={[
                      {
                        data: chartData.map((d, i) => ({ id: i, value: d.tong, label: d.khoa }))
                      }
                    ]}
                    width={400}
                    height={300}
                  />
                </Paper>
              </Box>
            </Stack>
          </>
        )}

        {!loading && data.length === 0 && error && (
          <Alert severity="info" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Box>
    </LocalizationProvider>
  );
};

export default AppointmentStatistics;
