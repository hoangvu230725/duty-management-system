import { useState, useEffect, useCallback, useRef } from 'react';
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
    Chip,
    TablePagination,
    Autocomplete,
    CircularProgress,
    Stack
} from '@mui/material';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';

// project imports
import appointmentSearchService from 'api/appointmentSearchService';
import { API } from 'utils/helper';

const AppointmentSearch = () => {
    const [appointments, setAppointments] = useState([]);
    const [filteredAppointments, setFilteredAppointments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Filter states
    const [selectedKhoa, setSelectedKhoa] = useState([]);
    const [selectedGiangVien, setSelectedGiangVien] = useState([]);
    const [selectedSinhVien, setSelectedSinhVien] = useState([]);
    const [selectedTrangThai, setSelectedTrangThai] = useState([]);
    const [fromDate, setFromDate] = useState(dayjs());
    const [toDate, setToDate] = useState(dayjs().add(30, 'day'));
    const [selectedHinhThuc, setSelectedHinhThuc] = useState([]);

    // Options for autocomplete
    const [khoaOptions, setKhoaOptions] = useState([]);
    const [giangVienOptions, setGiangVienOptions] = useState([]);
    const [sinhVienOptions, setSinhVienOptions] = useState([]);
    const [loadingGiangVien, setLoadingGiangVien] = useState(false);
    const [loadingSinhVien, setLoadingSinhVien] = useState(false);

    // Pagination
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // Debounce timers
    const giangVienSearchTimer = useRef(null);
    const sinhVienSearchTimer = useRef(null);

    useEffect(() => {
        // Load initial data
        loadAppointments();
        loadKhoa();
    }, []);

    // Cleanup timers on unmount
    useEffect(() => {
        return () => {
            if (giangVienSearchTimer.current) {
                clearTimeout(giangVienSearchTimer.current);
            }
            if (sinhVienSearchTimer.current) {
                clearTimeout(sinhVienSearchTimer.current);
            }
        };
    }, []);

    const loadKhoa = async () => {
        try {
            const response = await fetch(API.KHOA.GET_ALL);
            const data = await response.json();
            if (data.status && data.data) {
                setKhoaOptions(data.data || []);
            }
        } catch (err) {
            console.error('Error loading khoa:', err);
        }
    };

    const loadAppointments = async () => {
        setLoading(true);
        setError('');
        try {
            const filters = {
                date_from: fromDate.format('YYYY-MM-DD'),
                date_to: toDate.format('YYYY-MM-DD')
            };
            const response = await appointmentSearchService.searchAppointments(filters);
            if (response.success) {
                setAppointments(response.data.appointments || []);
                setFilteredAppointments(response.data.appointments || []);
            } else {
                setError(response.message || 'Không thể tải dữ liệu');
            }
        } catch (err) {
            console.error('Error loading appointments:', err);
            setError('Đã xảy ra lỗi khi tải dữ liệu');
        } finally {
            setLoading(false);
        }
    };

    const handleSearchGiangVien = useCallback((keyword) => {
        // Clear previous timer
        if (giangVienSearchTimer.current) {
            clearTimeout(giangVienSearchTimer.current);
        }

        if (!keyword || keyword.length < 2) {
            setGiangVienOptions([]);
            setLoadingGiangVien(false);
            return;
        }

        setLoadingGiangVien(true);

        // Debounce API call by 500ms
        giangVienSearchTimer.current = setTimeout(async () => {
            try {
                const response = await appointmentSearchService.searchUsers(keyword);
                if (response.success) {
                    setGiangVienOptions(response.data || []);
                }
            } catch (err) {
                console.error('Error searching giang vien:', err);
                setGiangVienOptions([]);
            } finally {
                setLoadingGiangVien(false);
            }
        }, 500);
    }, []);

    const handleSearchSinhVien = useCallback((keyword) => {
        // Clear previous timer
        if (sinhVienSearchTimer.current) {
            clearTimeout(sinhVienSearchTimer.current);
        }

        if (!keyword || keyword.length < 2) {
            setSinhVienOptions([]);
            setLoadingSinhVien(false);
            return;
        }

        setLoadingSinhVien(true);

        // Debounce API call by 500ms
        sinhVienSearchTimer.current = setTimeout(async () => {
            try {
                const response = await appointmentSearchService.searchUsers(keyword);
                if (response.success) {
                    setSinhVienOptions(response.data || []);
                }
            } catch (err) {
                console.error('Error searching sinh vien:', err);
                setSinhVienOptions([]);
            } finally {
                setLoadingSinhVien(false);
            }
        }, 500);
    }, []);

    const handleApplyFilters = async () => {
        if (fromDate.isAfter(toDate)) {
            setError('Ngày bắt đầu không được lớn hơn ngày kết thúc');
            return;
        }
        setError('');
        setLoading(true);

        try {
            const filters = {
                date_from: fromDate.format('YYYY-MM-DD'),
                date_to: toDate.format('YYYY-MM-DD'),
                khoa_ids: selectedKhoa.map(k => k.id),
                giang_vien_ids: selectedGiangVien.map(gv => gv.id),
                sinh_vien_ids: selectedSinhVien.map(sv => sv.id),
                trang_thai: selectedTrangThai,
                hinh_thuc: selectedHinhThuc
            };

            const response = await appointmentSearchService.searchAppointments(filters);
            if (response.success) {
                setFilteredAppointments(response.data.appointments || []);
                setPage(0);
            } else {
                setError(response.message || 'Không thể lọc dữ liệu');
                setFilteredAppointments([]);
            }
        } catch (err) {
            console.error('Error applying filters:', err);
            setError('Đã xảy ra lỗi khi lọc dữ liệu');
            setFilteredAppointments([]);
        } finally {
            setLoading(false);
        }
    };

    const handleClearFilters = () => {
        setSelectedKhoa([]);
        setSelectedGiangVien([]);
        setSelectedSinhVien([]);
        setSelectedTrangThai([]);
        setFromDate(dayjs());
        setToDate(dayjs().add(30, 'day'));
        setSelectedHinhThuc([]);
        setError('');
        setPage(0);
        loadAppointments();
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const paginatedData = filteredAppointments.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

    const getStatusColor = (status) => {
        switch (status) {
            case 'Đang chờ': return 'warning';
            case 'Đã xác nhận': return 'info';
            case 'Đã hủy': return 'error';
            case 'Hoàn thành': return 'success';
            default: return 'default';
        }
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Box sx={{ p: 3 }}>
                <Typography variant="h4" gutterBottom>
                    Lọc lịch hẹn toàn trường
                </Typography>

                <Paper sx={{ p: 2, mb: 3 }}>
                    <Typography variant="h6" gutterBottom>
                        Bộ lọc
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                        <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
                            <Autocomplete
                                multiple
                                options={khoaOptions}
                                value={selectedKhoa}
                                onChange={(event, newValue) => setSelectedKhoa(newValue)}
                                getOptionLabel={(option) => option.ten_khoa || ''}
                                isOptionEqualToValue={(option, value) => option.id === value.id}
                                renderInput={(params) => <TextField {...params} label="Khoa" />}
                                renderTags={(value, getTagProps) =>
                                    value.map((option, index) => (
                                        <Chip variant="outlined" label={option.ten_khoa} {...getTagProps({ index })} key={option.id} />
                                    ))
                                }
                            />
                        </Box>
                        <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
                            <Autocomplete
                                multiple
                                options={giangVienOptions}
                                value={selectedGiangVien}
                                onChange={(event, newValue) => setSelectedGiangVien(newValue)}
                                onInputChange={(event, newInputValue) => {
                                    if (event?.type === 'change') {
                                        handleSearchGiangVien(newInputValue);
                                    }
                                }}
                                getOptionLabel={(option) => {
                                    const name = option.name || '';
                                    const email = option.email || '';
                                    return name ? `${name} (${email})` : email;
                                }}
                                isOptionEqualToValue={(option, value) => option.id === value.id}
                                loading={loadingGiangVien}
                                noOptionsText={loadingGiangVien ? "Đang tìm kiếm..." : "Nhập tối thiểu 2 ký tự để tìm kiếm"}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="Giảng viên"
                                        placeholder="Tìm theo tên hoặc email"
                                        InputProps={{
                                            ...params.InputProps,
                                            endAdornment: (
                                                <>
                                                    {loadingGiangVien ? <CircularProgress color="inherit" size={20} /> : null}
                                                    {params.InputProps.endAdornment}
                                                </>
                                            ),
                                        }}
                                    />
                                )}
                                renderOption={(props, option) => (
                                    <li {...props} key={option.id}>
                                        <Stack>
                                            <Typography variant="body2" fontWeight="500">
                                                {option.name}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {option.email}
                                            </Typography>
                                        </Stack>
                                    </li>
                                )}
                                renderTags={(value, getTagProps) =>
                                    value.map((option, index) => (
                                        <Chip
                                            variant="outlined"
                                            label={option.name || option.email}
                                            {...getTagProps({ index })}
                                            key={option.id}
                                        />
                                    ))
                                }
                            />
                        </Box>
                        <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
                            <Autocomplete
                                multiple
                                options={sinhVienOptions}
                                value={selectedSinhVien}
                                onChange={(event, newValue) => setSelectedSinhVien(newValue)}
                                onInputChange={(event, newInputValue) => {
                                    if (event?.type === 'change') {
                                        handleSearchSinhVien(newInputValue);
                                    }
                                }}
                                getOptionLabel={(option) => {
                                    const name = option.name || '';
                                    const email = option.email || '';
                                    return name ? `${name} (${email})` : email;
                                }}
                                isOptionEqualToValue={(option, value) => option.id === value.id}
                                loading={loadingSinhVien}
                                noOptionsText={loadingSinhVien ? "Đang tìm kiếm..." : "Nhập tối thiểu 2 ký tự để tìm kiếm"}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="Sinh viên"
                                        placeholder="Tìm theo tên hoặc email"
                                        InputProps={{
                                            ...params.InputProps,
                                            endAdornment: (
                                                <>
                                                    {loadingSinhVien ? <CircularProgress color="inherit" size={20} /> : null}
                                                    {params.InputProps.endAdornment}
                                                </>
                                            ),
                                        }}
                                    />
                                )}
                                renderOption={(props, option) => (
                                    <li {...props} key={option.id}>
                                        <Stack>
                                            <Typography variant="body2" fontWeight="500">
                                                {option.name}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {option.email}
                                            </Typography>
                                        </Stack>
                                    </li>
                                )}
                                renderTags={(value, getTagProps) =>
                                    value.map((option, index) => (
                                        <Chip
                                            variant="outlined"
                                            label={option.name || option.email}
                                            {...getTagProps({ index })}
                                            key={option.id}
                                        />
                                    ))
                                }
                            />
                        </Box>
                        <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
                            <FormControl fullWidth>
                                <InputLabel>Trạng thái</InputLabel>
                                <Select
                                    multiple
                                    value={selectedTrangThai}
                                    onChange={(e) => setSelectedTrangThai(e.target.value)}
                                    renderValue={(selected) => selected.join(', ')}
                                >
                                    <MenuItem value="Đang chờ">Đang chờ</MenuItem>
                                    <MenuItem value="Đã xác nhận">Đã xác nhận</MenuItem>
                                    <MenuItem value="Đã hủy">Đã hủy</MenuItem>
                                    <MenuItem value="Hoàn thành">Hoàn thành</MenuItem>
                                </Select>
                            </FormControl>
                        </Box>
                        <Box sx={{ flex: '1 1 200px', minWidth: '180px' }}>
                            <DatePicker
                                label="Từ ngày"
                                value={fromDate}
                                onChange={setFromDate}
                                renderInput={(params) => <TextField {...params} fullWidth />}
                            />
                        </Box>
                        <Box sx={{ flex: '1 1 200px', minWidth: '180px' }}>
                            <DatePicker
                                label="Đến ngày"
                                value={toDate}
                                onChange={setToDate}
                                renderInput={(params) => <TextField {...params} fullWidth />}
                            />
                        </Box>
                        <Box sx={{ flex: '1 1 200px', minWidth: '180px' }}>
                            <FormControl fullWidth>
                                <InputLabel>Hình thức</InputLabel>
                                <Select
                                    multiple
                                    value={selectedHinhThuc}
                                    onChange={(e) => setSelectedHinhThuc(e.target.value)}
                                    renderValue={(selected) => selected.join(', ')}
                                >
                                    <MenuItem value="Online">Online</MenuItem>
                                    <MenuItem value="Offline">Offline</MenuItem>
                                </Select>
                            </FormControl>
                        </Box>
                        <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                                <Button variant="contained" onClick={handleApplyFilters} sx={{ flex: 1 }}>
                                    Áp dụng lọc
                                </Button>
                                <Button variant="outlined" onClick={handleClearFilters} sx={{ flex: 1 }}>
                                    Xóa bộ lọc
                                </Button>
                            </Box>
                        </Box>
                    </Box>
                    {error && (
                        <Alert severity="error" sx={{ mt: 2 }}>
                            {error}
                        </Alert>
                    )}
                </Paper>

                {loading && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                        <CircularProgress />
                    </Box>
                )}

                {!loading && (
                    <>
                        <Typography variant="h6" gutterBottom>
                            Kết quả: {filteredAppointments.length} lịch hẹn
                        </Typography>
                        {filteredAppointments.length > 0 ? (
                            <Paper>
                                <TableContainer>
                                    <Table>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell>STT</TableCell>
                                                <TableCell>Sinh viên</TableCell>
                                                <TableCell>Giảng viên</TableCell>
                                                <TableCell>Khoa</TableCell>
                                                <TableCell>Thời gian</TableCell>
                                                <TableCell>Hình thức</TableCell>
                                                <TableCell>Trạng thái</TableCell>
                                                <TableCell>Phòng</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {paginatedData.map((appointment, index) => (
                                                <TableRow key={appointment.id}>
                                                    <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                                                    <TableCell>{appointment.sinh_vien?.name || 'N/A'}</TableCell>
                                                    <TableCell>{appointment.giang_vien?.name || 'N/A'}</TableCell>
                                                    <TableCell>{appointment.khoa || 'N/A'}</TableCell>
                                                    <TableCell>{appointment.thoi_gian || 'N/A'}</TableCell>
                                                    <TableCell>{appointment.hinh_thuc || 'N/A'}</TableCell>
                                                    <TableCell>
                                                        <Chip
                                                            label={appointment.trang_thai}
                                                            color={getStatusColor(appointment.trang_thai)}
                                                            size="small"
                                                        />
                                                    </TableCell>
                                                    <TableCell>{appointment.phong || 'N/A'}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                                <TablePagination
                                    component="div"
                                    count={filteredAppointments.length}
                                    page={page}
                                    onPageChange={handleChangePage}
                                    rowsPerPage={rowsPerPage}
                                    onRowsPerPageChange={handleChangeRowsPerPage}
                                    rowsPerPageOptions={[5, 10, 25]}
                                />
                            </Paper>
                        ) : (
                            <Alert severity="info">Không tìm thấy lịch hẹn nào phù hợp với bộ lọc đã chọn.</Alert>
                        )}
                    </>
                )}
            </Box>
        </LocalizationProvider>
    );
};

export default AppointmentSearch;