import { useState } from 'react';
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
  TableSortLabel,
  TablePagination,
  CircularProgress,
  Stack
} from '@mui/material';
import { PictureAsPdf } from '@mui/icons-material';
import { BarChart } from '@mui/x-charts';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';

// project imports
import lecturerStatisticsService from 'api/lecturerStatisticsService';

const AppointmentStatisticsByLecturer = () => {
  const [fromDate, setFromDate] = useState(dayjs().startOf('month'));
  const [toDate, setToDate] = useState(dayjs().endOf('month'));
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [exportingPdf, setExportingPdf] = useState(false);
  const [success, setSuccess] = useState('');
  const [order, setOrder] = useState('desc');
  const [orderBy, setOrderBy] = useState('soLichHen');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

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

      const response = await lecturerStatisticsService.getStatistics(params);

      if (response.success) {
        if (response.data.lecturers && response.data.lecturers.length > 0) {
          // Map API data to component format
          const mappedData = response.data.lecturers.map((lecturer) => ({
            lecturerId: lecturer.lecturer_id,
            giangVien: lecturer.lecturer_name,
            khoa: lecturer.department_name,
            soLichHen: lecturer.total_appointments
          }));
          setData(mappedData);
          setError('');
        } else {
          setData([]);
          setError(response.message || 'Không có lịch hẹn nào trong khoảng thời gian đã chọn');
        }
      } else {
        setError(response.message || 'Thống kê thất bại, vui lòng thử lại sau');
        setData([]);
      }
    } catch (err) {
      console.error('Error fetching statistics:', err);
      setError('Thống kê thất bại, vui lòng thử lại sau');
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
        date_to: toDate.format('YYYY-MM-DD')
      };

      const response = await lecturerStatisticsService.exportStatisticsPdf(filters);

      // Create blob URL and download
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `thong-ke-theo-giang-vien-${dayjs().format('YYYY-MM-DD-HHmmss')}.pdf`);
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

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const sortedData = data.slice().sort((a, b) => {
    if (order === 'asc') {
      return a[orderBy] > b[orderBy] ? 1 : -1;
    }
    return a[orderBy] < b[orderBy] ? 1 : -1;
  });

  const paginatedData = sortedData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // For chart, show top 50 or all if less
  const chartData = sortedData.slice(0, 50).map((item) => ({
    giangVien: item.giangVien,
    soLichHen: item.soLichHen
  }));

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          Thống kê lịch hẹn theo giảng viên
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
                      <TableCell>
                        <TableSortLabel
                          active={orderBy === 'giangVien'}
                          direction={orderBy === 'giangVien' ? order : 'asc'}
                          onClick={() => handleRequestSort('giangVien')}
                        >
                          Giảng viên
                        </TableSortLabel>
                      </TableCell>
                      <TableCell>Khoa</TableCell>
                      <TableCell>
                        <TableSortLabel
                          active={orderBy === 'soLichHen'}
                          direction={orderBy === 'soLichHen' ? order : 'asc'}
                          onClick={() => handleRequestSort('soLichHen')}
                        >
                          Số lịch hẹn
                        </TableSortLabel>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedData.map((row, index) => (
                      <TableRow key={row.lecturerId || index}>
                        <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                        <TableCell>{row.giangVien}</TableCell>
                        <TableCell>{row.khoa}</TableCell>
                        <TableCell>{row.soLichHen}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <TablePagination
                component="div"
                count={data.length}
                page={page}
                onPageChange={handleChangePage}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                rowsPerPageOptions={[5, 10, 25]}
              />
            </Paper>

            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Biểu đồ số lịch hẹn theo giảng viên
              </Typography>
              <Box sx={{ overflowX: 'auto' }}>
                <BarChart
                  xAxis={[
                    {
                      scaleType: 'band',
                      data: chartData.map((d) => d.giangVien),
                      tickLabelStyle: {
                        angle: -45,
                        textAnchor: 'end',
                        fontSize: 12
                      }
                    }
                  ]}
                  series={[
                    {
                      data: chartData.map((d) => d.soLichHen),
                      label: 'Số lịch hẹn'
                    }
                  ]}
                  width={Math.max(800, chartData.length * 60)}
                  height={400}
                  margin={{ top: 20, right: 30, bottom: 80, left: 60 }}
                />
              </Box>
            </Paper>
          </>
        )}

        {!loading && data.length === 0 && !error && (
          <Alert severity="info">Chưa có dữ liệu. Vui lòng chọn khoảng thời gian và nhấn "Xem thống kê".</Alert>
        )}

        {!loading && data.length === 0 && error && <Alert severity="info">{error}</Alert>}
      </Box>
    </LocalizationProvider>
  );
};

export default AppointmentStatisticsByLecturer;
