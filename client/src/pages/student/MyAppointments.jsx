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
  getMyAppointments,
  getMyAppointmentStats,
  searchLecturers,
  checkUserRole,
  exportMyAppointmentsPdf
} from '../../api/studentAppointmentService';

const MyAppointments = () => {
  // States
  const [loading, setLoading] = useState(false);
  const [roleLoading, setRoleLoading] = useState(true);
  const [userRole, setUserRole] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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
    giang_vien_ids: [],
    trang_thai: [],
    hinh_thuc: []
  });

  // Autocomplete states
  const [lecturerOptions, setLecturerOptions] = useState([]);
  const [lecturerLoading, setLecturerLoading] = useState(false);
  const [selectedLecturers, setSelectedLecturers] = useState([]);

  // PDF Export state
  const [exportingPdf, setExportingPdf] = useState(false);

  // Debounce timer
  const lecturerSearchTimer = useRef(null);

  // Trạng thái options
  const trangThaiOptions = [
    { value: 'cho_duyet', label: 'Đang chờ' },
    { value: 'da_duyet', label: 'Đã xác nhận' },
    { value: 'huy', label: 'Đã hủy' },
    { value: 'hoan_thanh', label: 'Hoàn thành' }
  ];

  const hinhThucOptions = [
    { value: 'online', label: 'Online' },
    { value: 'truc_tiep', label: 'Trực tiếp' }
  ];

  // Check user role trước khi vào trang
  useEffect(() => {
    const checkRole = async () => {
      try {
        const response = await checkUserRole(7); // Giả lập student_id = 7
        if (response.success) {
          setUserRole(response.data);
          if (response.data.role !== 1) {
            setError('Bạn không có quyền truy cập trang này. Chỉ sinh viên mới có thể xem lịch hẹn của mình.');
          }
        }
      } catch (err) {
        setError('Không thể kiểm tra quyền truy cập');
      } finally {
        setRoleLoading(false);
      }
    };

    checkRole();
  }, []);

  // Load stats
  useEffect(() => {
    if (userRole?.role === 1) {
      loadStats();
    }
  }, [userRole]);

  // Load appointments on mount
  useEffect(() => {
    if (userRole?.role === 1) {
      loadAppointments();
    }
  }, [pagination.currentPage, userRole]);

  const loadStats = async () => {
    try {
      const response = await getMyAppointmentStats(7);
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
        student_id: 7, // Giả lập
        ...filters,
        page: pagination.currentPage,
        per_page: pagination.perPage
      };

      const response = await getMyAppointments(params);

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
      setError(err.response?.data?.message || 'Có lỗi xảy ra khi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  // Debounced lecturer search
  const handleSearchLecturer = useCallback((keyword) => {
    if (lecturerSearchTimer.current) {
      clearTimeout(lecturerSearchTimer.current);
    }

    if (!keyword || keyword.length < 2) {
      setLecturerOptions([]);
      return;
    }

    setLecturerLoading(true);

    lecturerSearchTimer.current = setTimeout(async () => {
      try {
        const response = await searchLecturers(keyword);
        if (response.success) {
          setLecturerOptions(response.data || []);
        }
      } catch (err) {
        console.error('Error searching lecturers:', err);
      } finally {
        setLecturerLoading(false);
      }
    }, 500);
  }, []);

  // Cleanup timer
  useEffect(() => {
    return () => {
      if (lecturerSearchTimer.current) {
        clearTimeout(lecturerSearchTimer.current);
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
      giang_vien_ids: selectedLecturers.map((l) => l.id)
    };

    setFilters(filterParams);
    setPagination({ ...pagination, currentPage: 1 });

    // Load appointments with new filters immediately
    setLoading(true);
    setError('');

    try {
      const params = {
        student_id: 7, // Giả lập
        ...filterParams,
        page: 1,
        per_page: pagination.perPage
      };

      const response = await getMyAppointments(params);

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
      giang_vien_ids: [],
      trang_thai: [],
      hinh_thuc: []
    };

    setFilters(clearedFilters);
    setSelectedLecturers([]);
    setPagination({ ...pagination, currentPage: 1 });

    // Load appointments with cleared filters immediately
    setLoading(true);
    setError('');

    try {
      const params = {
        student_id: 7, // Giả lập
        ...clearedFilters,
        page: 1,
        per_page: pagination.perPage
      };

      const response = await getMyAppointments(params);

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

  const handleExportPdf = async () => {
    setExportingPdf(true);
    setError('');

    try {
      // Use current applied filters (already has giang_vien_ids set)
      const filterParams = {
        student_id: 7, // Giả lập
        ...filters
      };

      // Call API to export PDF
      const response = await exportMyAppointmentsPdf(filterParams);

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
      link.setAttribute('download', `lich-hen-sinh-vien-${dayjs().format('YYYY-MM-DD-HHmmss')}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      setSuccess('Xuất PDF thành công!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error exporting PDF:', err);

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

  const handlePageChange = (event, value) => {
    setPagination({ ...pagination, currentPage: value });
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

  // Nếu không phải sinh viên
  if (userRole && userRole.role !== 1) {
    return (
      <Box p={3}>
        <Alert severity="error">Bạn không có quyền truy cập trang này. Chỉ sinh viên mới có thể xem lịch hẹn của mình.</Alert>
      </Box>
    );
  }

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        Lịch Hẹn Của Tôi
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
            {/* Row 1: Date Range + Lecturer */}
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
                options={lecturerOptions}
                getOptionLabel={(option) => option.name || ''}
                value={selectedLecturers}
                onChange={(event, newValue) => setSelectedLecturers(newValue)}
                onInputChange={(event, newInputValue) => {
                  handleSearchLecturer(newInputValue);
                }}
                loading={lecturerLoading}
                sx={{ flex: '2 1 300px', minWidth: '300px' }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Giảng viên"
                    placeholder="Tìm theo tên hoặc email"
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          {lecturerLoading ? <CircularProgress color="inherit" size={20} /> : null}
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

      {/* Alerts */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      {/* Table */}
      <Card>
        <CardContent>
          {loading ? (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px">
              <CircularProgress />
            </Box>
          ) : (
            <>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Ngày</TableCell>
                      <TableCell>Thời gian</TableCell>
                      <TableCell>Giảng viên</TableCell>
                      <TableCell>Phòng</TableCell>
                      <TableCell>Hình thức</TableCell>
                      <TableCell>Trạng thái</TableCell>
                      <TableCell>Lý do hủy</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {appointments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center">
                          <Typography color="textSecondary">Không có lịch hẹn nào</Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      appointments.map((appointment) => (
                        <TableRow key={appointment.id}>
                          <TableCell>{dayjs(appointment.ngay_hen).format('DD/MM/YYYY')}</TableCell>
                          <TableCell>
                            {appointment.gio_batdau} - {appointment.gio_ketthuc}
                          </TableCell>
                          <TableCell>
                            <Stack>
                              <Typography variant="body2">{appointment.giang_vien.name}</Typography>
                              <Typography variant="caption" color="textSecondary">
                                {appointment.giang_vien.email}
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
                              size="small"
                              color={getStatusColor(appointment.trang_thai)}
                            />
                          </TableCell>
                          <TableCell>{appointment.ly_do_huy || '-'}</TableCell>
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

              {/* Total count */}
              {appointments.length > 0 && (
                <Typography variant="body2" color="textSecondary" mt={2} textAlign="center">
                  Hiển thị {appointments.length} trên tổng số {pagination.total} lịch hẹn
                </Typography>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default MyAppointments;
