import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Stack,
  Autocomplete,
  CircularProgress,
  Alert,
  Pagination,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  OutlinedInput
} from '@mui/material';
import { Search, FilterList, Clear, PictureAsPdf } from '@mui/icons-material';
import dayjs from 'dayjs';
import {
  getLecturerAppointments,
  getLecturerAppointmentStats,
  searchStudents,
  exportLecturerAppointmentsPdf
} from '../../api/lecturerAppointmentService';
import { checkUserRole } from '../../api/studentAppointmentService';

const LecturerMyAppointments = () => {
  // States
  const [loading, setLoading] = useState(false);
  const [roleLoading, setRoleLoading] = useState(true);
  const [userRole, setUserRole] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [exportingPdf, setExportingPdf] = useState(false);

  // Pagination
  const [pagination, setPagination] = useState({
    currentPage: 1,
    lastPage: 1,
    total: 0,
    perPage: 15
  });

  // Filter states
  const [filters, setFilters] = useState({
    date_from: dayjs().format('YYYY-MM-DD'),
    date_to: dayjs().add(30, 'day').format('YYYY-MM-DD'),
    sinh_vien_ids: [],
    trang_thai: [],
    hinh_thuc: []
  });

  // Autocomplete states
  const [studentOptions, setStudentOptions] = useState([]);
  const [studentLoading, setStudentLoading] = useState(false);
  const [selectedStudents, setSelectedStudents] = useState([]);

  // Debounce timer
  const studentSearchTimer = useRef(null);

  // Trạng thái options
  const trangThaiOptions = [
    { value: 'cho_duyet', label: 'Đang chờ' },
    { value: 'da_duyet', label: 'Đã xác nhận' },
    { value: 'huy', label: 'Đã hủy' },
    { value: 'hoan_thanh', label: 'Hoàn thành' }
  ];

  // Hình thức options
  const hinhThucOptions = [
    { value: 'truc_tiep', label: 'Trực tiếp' },
    { value: 'online', label: 'Online' }
  ];

  // Load role check
  useEffect(() => {
    const checkRole = async () => {
      try {
        const response = await checkUserRole(1); // Giả lập lecturer user_id=1
        setUserRole(response.data);
      } catch (err) {
        console.error('Error checking role:', err);
        setError('Không thể xác thực quyền truy cập');
      } finally {
        setRoleLoading(false);
      }
    };

    checkRole();
  }, []);

  // Load stats
  useEffect(() => {
    if (userRole && userRole.role === 2) {
      // 2 = giảng viên
      loadStats();
    }
  }, [userRole]);

  // Load appointments khi filter hoặc pagination thay đổi
  useEffect(() => {
    if (userRole && userRole.role === 2) {
      loadAppointments();
    }
  }, [userRole, pagination.currentPage]);

  const loadStats = async () => {
    try {
      const response = await getLecturerAppointmentStats(1); // Giả lập lecturer_id=1
      if (response.success) {
        setStats(response.data);
      }
    } catch (err) {
      console.error('Error loading stats:', err);
    }
  };

  const loadAppointments = async () => {
    setLoading(true);
    setError('');

    try {
      const params = {
        lecturer_id: 1, // Giả lập
        ...filters,
        page: pagination.currentPage,
        per_page: pagination.perPage
      };

      const response = await getLecturerAppointments(params);

      if (response.success) {
        setAppointments(response.data.data || []);
        setPagination({
          currentPage: response.data.current_page,
          lastPage: response.data.last_page,
          total: response.data.total,
          perPage: response.data.per_page
        });

        if (response.data.data.length === 0) {
          setError('Không có lịch hẹn phù hợp');
        }
      } else {
        setError(response.message || 'Có lỗi xảy ra khi tải dữ liệu');
      }
    } catch (err) {
      console.error('Error loading appointments:', err);
      setError('Có lỗi xảy ra khi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  // Debounced search sinh viên
  const handleSearchStudent = useCallback((keyword) => {
    if (studentSearchTimer.current) {
      clearTimeout(studentSearchTimer.current);
    }

    if (!keyword || keyword.trim().length < 2) {
      setStudentOptions([]);
      return;
    }

    setStudentLoading(true);

    studentSearchTimer.current = setTimeout(async () => {
      try {
        const response = await searchStudents(keyword);
        if (response.success) {
          setStudentOptions(response.data || []);
        }
      } catch (err) {
        console.error('Error searching students:', err);
      } finally {
        setStudentLoading(false);
      }
    }, 500);
  }, []);

  // Cleanup timer
  useEffect(() => {
    return () => {
      if (studentSearchTimer.current) {
        clearTimeout(studentSearchTimer.current);
      }
    };
  }, []);

  const handleApplyFilters = async () => {
    // Validate date range
    if (filters.date_from && filters.date_to) {
      const dateFrom = dayjs(filters.date_from);
      const dateTo = dayjs(filters.date_to);

      if (dateFrom.isAfter(dateTo)) {
        setError('Ngày bắt đầu không được lớn hơn ngày kết thúc');
        return;
      }
    }

    // Map selected objects to IDs
    const filterParams = {
      ...filters,
      sinh_vien_ids: selectedStudents.map((s) => s.id)
    };

    setFilters(filterParams);
    setPagination({ ...pagination, currentPage: 1 });

    // Load appointments with new filters immediately
    setLoading(true);
    setError('');

    try {
      const params = {
        lecturer_id: 1, // Giả lập
        ...filterParams,
        page: 1,
        per_page: pagination.perPage
      };

      const response = await getLecturerAppointments(params);

      if (response.success) {
        setAppointments(response.data.data || []);
        setPagination({
          currentPage: response.data.current_page,
          lastPage: response.data.last_page,
          total: response.data.total,
          perPage: response.data.per_page
        });

        if (response.data.data.length === 0) {
          setError('Không có lịch hẹn phù hợp');
        }
      } else {
        setError(response.message || 'Có lỗi xảy ra khi tải dữ liệu');
      }
    } catch (err) {
      console.error('Error loading appointments:', err);
      setError('Có lỗi xảy ra khi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const handleClearFilters = async () => {
    const clearedFilters = {
      date_from: dayjs().format('YYYY-MM-DD'),
      date_to: dayjs().add(30, 'day').format('YYYY-MM-DD'),
      sinh_vien_ids: [],
      trang_thai: [],
      hinh_thuc: []
    };

    setFilters(clearedFilters);
    setSelectedStudents([]);
    setPagination({ ...pagination, currentPage: 1 });

    // Load appointments with cleared filters immediately
    setLoading(true);
    setError('');

    try {
      const params = {
        lecturer_id: 1, // Giả lập
        ...clearedFilters,
        page: 1,
        per_page: pagination.perPage
      };

      const response = await getLecturerAppointments(params);

      if (response.success) {
        setAppointments(response.data.data || []);
        setPagination({
          currentPage: response.data.current_page,
          lastPage: response.data.last_page,
          total: response.data.total,
          perPage: response.data.per_page
        });

        if (response.data.data.length === 0) {
          setError('Không có lịch hẹn phù hợp');
        }

        setSuccess('Đã xóa bộ lọc');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.message || 'Có lỗi xảy ra khi tải dữ liệu');
      }
    } catch (err) {
      console.error('Error loading appointments:', err);
      setError('Có lỗi xảy ra khi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (event, value) => {
    setPagination({ ...pagination, currentPage: value });
  };

  const handleExportPdf = async () => {
    setExportingPdf(true);
    setError('');

    try {
      const filterParams = {
        lecturer_id: 1,
        ...filters
      };

      const response = await exportLecturerAppointmentsPdf(filterParams);

      // Check if response is error JSON
      if (response.headers['content-type']?.includes('application/json')) {
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const error = JSON.parse(reader.result);
            setError(error.message || 'Xuất PDF thất bại');
          } catch {
            setError('Xuất PDF thất bại');
          }
        };
        reader.readAsText(response.data);
        return;
      }

      // Create blob link to download
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `lich-hen-giang-vien-${dayjs().format('YYYY-MM-DD-HHmmss')}.pdf`;
      link.style.display = 'none';
      document.body.appendChild(link);
      
      // Use setTimeout to avoid IDM intercepting
      setTimeout(() => {
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }, 100);

      setSuccess('Xuất PDF thành công!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      // Check if it's IDM intercepting (means download was successful)
      if (err.message === 'Network Error' && !err.response) {
        setSuccess('Xuất PDF thành công!');
        setTimeout(() => setSuccess(''), 3000);
        return;
      }

      // Try to parse error from blob
      if (err.response?.data instanceof Blob) {
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const error = JSON.parse(reader.result);
            setError(error.message || 'Xuất PDF thất bại, vui lòng thử lại sau');
          } catch {
            setError('Xuất PDF thất bại, vui lòng thử lại sau');
          }
        };
        reader.readAsText(err.response.data);
      } else {
        setError('Xuất PDF thất bại, vui lòng thử lại sau');
      }
    } finally {
      setExportingPdf(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'cho_duyet':
        return 'warning';
      case 'da_duyet':
        return 'success';
      case 'huy':
        return 'error';
      case 'hoan_thanh':
        return 'info';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status) => {
    const found = trangThaiOptions.find((opt) => opt.value === status);
    return found ? found.label : status;
  };

  const getHinhThucLabel = (hinhThuc) => {
    const found = hinhThucOptions.find((opt) => opt.value === hinhThuc);
    return found ? found.label : hinhThuc;
  };

  // Nếu đang check role
  if (roleLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  // Nếu không phải giảng viên
  if (userRole && userRole.role !== 2) {
    return (
      <Box p={3}>
        <Alert severity="error">Bạn không có quyền truy cập trang này. Chỉ giảng viên mới có thể xem lịch hẹn của mình.</Alert>
      </Box>
    );
  }

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        Lịch Hẹn Của Tôi (Giảng Viên)
      </Typography>

      {/* Statistics Cards */}
      {stats && (
        <Grid container spacing={2} mb={3}>
          <Grid item xs={12} sm={6} md={2.4}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Tổng số
                </Typography>
                <Typography variant="h5">{stats.total}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Đang chờ
                </Typography>
                <Typography variant="h5" color="warning.main">
                  {stats.cho_duyet}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Đã xác nhận
                </Typography>
                <Typography variant="h5" color="success.main">
                  {stats.da_duyet}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Đã hủy
                </Typography>
                <Typography variant="h5" color="error.main">
                  {stats.huy}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Hoàn thành
                </Typography>
                <Typography variant="h5" color="info.main">
                  {stats.hoan_thanh}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            <FilterList sx={{ mr: 1, verticalAlign: 'middle' }} />
            Bộ lọc
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Row 1: Date Range + Student */}
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <TextField
                label="Từ ngày"
                type="date"
                value={filters.date_from}
                onChange={(e) => setFilters({ ...filters, date_from: e.target.value })}
                InputLabelProps={{ shrink: true }}
                sx={{ flex: '1 1 200px', minWidth: '200px' }}
              />

              <TextField
                label="Đến ngày"
                type="date"
                value={filters.date_to}
                onChange={(e) => setFilters({ ...filters, date_to: e.target.value })}
                InputLabelProps={{ shrink: true }}
                sx={{ flex: '1 1 200px', minWidth: '200px' }}
              />

              <Autocomplete
                multiple
                options={studentOptions}
                getOptionLabel={(option) => option.name || ''}
                value={selectedStudents}
                onChange={(event, newValue) => setSelectedStudents(newValue)}
                onInputChange={(event, newInputValue) => {
                  handleSearchStudent(newInputValue);
                }}
                loading={studentLoading}
                sx={{ flex: '2 1 300px', minWidth: '300px' }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Sinh viên"
                    placeholder="Tìm theo tên hoặc email"
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          {studentLoading ? <CircularProgress color="inherit" size={20} /> : null}
                          {params.InputProps.endAdornment}
                        </>
                      )
                    }}
                  />
                )}
                renderOption={(props, option) => (
                  <li {...props} key={option.id}>
                    <Stack>
                      <Typography variant="body2">{option.name}</Typography>
                      <Typography variant="caption" color="textSecondary">
                        {option.email}
                      </Typography>
                    </Stack>
                  </li>
                )}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => <Chip label={option.name} {...getTagProps({ index })} key={option.id} />)
                }
              />
            </Box>

            {/* Row 2: Status + Format + Buttons */}
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-start' }}>
              <FormControl sx={{ flex: '1 1 200px', minWidth: '200px' }}>
                <InputLabel>Trạng thái</InputLabel>
                <Select
                  multiple
                  value={filters.trang_thai}
                  onChange={(e) => setFilters({ ...filters, trang_thai: e.target.value })}
                  input={<OutlinedInput label="Trạng thái" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip key={value} label={getStatusLabel(value)} size="small" />
                      ))}
                    </Box>
                  )}
                >
                  {trangThaiOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl sx={{ flex: '1 1 200px', minWidth: '200px' }}>
                <InputLabel>Hình thức</InputLabel>
                <Select
                  multiple
                  value={filters.hinh_thuc}
                  onChange={(e) => setFilters({ ...filters, hinh_thuc: e.target.value })}
                  input={<OutlinedInput label="Hình thức" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip key={value} label={getHinhThucLabel(value)} size="small" />
                      ))}
                    </Box>
                  )}
                >
                  {hinhThucOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Stack direction="row" spacing={2} sx={{ flex: '1 1 auto' }}>
                <Button variant="contained" startIcon={<Search />} onClick={handleApplyFilters} disabled={loading}>
                  Áp dụng lọc
                </Button>
                <Button variant="outlined" startIcon={<Clear />} onClick={handleClearFilters} disabled={loading}>
                  Xóa bộ lọc
                </Button>
                <Button
                  variant="contained"
                  color="error"
                  startIcon={<PictureAsPdf />}
                  onClick={handleExportPdf}
                  disabled={loading || exportingPdf || appointments.length === 0}
                >
                  {exportingPdf ? 'Đang xuất...' : 'Xuất PDF'}
                </Button>
              </Stack>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Messages */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      {/* Appointments Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Danh sách lịch hẹn ({pagination.total})
          </Typography>

          {loading ? (
            <Box display="flex" justifyContent="center" p={3}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              <TableContainer component={Paper} sx={{ mt: 2 }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>STT</TableCell>
                      <TableCell>Ngày hẹn</TableCell>
                      <TableCell>Giờ</TableCell>
                      <TableCell>Sinh viên</TableCell>
                      <TableCell>Phòng</TableCell>
                      <TableCell>Hình thức</TableCell>
                      <TableCell>Trạng thái</TableCell>
                      <TableCell>Ngày tạo</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {appointments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} align="center">
                          Không có dữ liệu
                        </TableCell>
                      </TableRow>
                    ) : (
                      appointments.map((appointment, index) => (
                        <TableRow key={appointment.id}>
                          <TableCell>{(pagination.currentPage - 1) * pagination.perPage + index + 1}</TableCell>
                          <TableCell>{dayjs(appointment.ngay_hen).format('DD/MM/YYYY')}</TableCell>
                          <TableCell>
                            {appointment.gio_batdau} - {appointment.gio_ketthuc}
                          </TableCell>
                          <TableCell>
                            <Stack>
                              <Typography variant="body2">{appointment.sinh_vien.name}</Typography>
                              <Typography variant="caption" color="textSecondary">
                                {appointment.sinh_vien.email}
                              </Typography>
                            </Stack>
                          </TableCell>
                          <TableCell>{appointment.phong}</TableCell>
                          <TableCell>
                            <Chip
                              label={getHinhThucLabel(appointment.hinh_thuc)}
                              size="small"
                              color={appointment.hinh_thuc === 'online' ? 'primary' : 'default'}
                            />
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={getStatusLabel(appointment.trang_thai)}
                              color={getStatusColor(appointment.trang_thai)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>{dayjs(appointment.created_at).format('DD/MM/YYYY HH:mm')}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Pagination */}
              {pagination.lastPage > 1 && (
                <Box display="flex" justifyContent="center" mt={3}>
                  <Pagination count={pagination.lastPage} page={pagination.currentPage} onChange={handlePageChange} color="primary" />
                </Box>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default LecturerMyAppointments;
