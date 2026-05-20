import { useState, useEffect } from 'react';
import {
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    FormControl,
    Grid,
    IconButton,
    InputAdornment,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TablePagination,
    TableRow,
    TextField,
    Tooltip,
    Typography,
    Alert,
    CircularProgress,
    Stack
} from '@mui/material';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';

// project imports
import MainCard from 'components/MainCard';
import notificationService from 'api/notificationService';

// icons
import {
    BellOutlined,
    SearchOutlined,
    EyeOutlined,
    FilterOutlined,
    ReloadOutlined,
    DownloadOutlined,
    FileTextOutlined
} from '@ant-design/icons';

// ==============================|| ADMIN - NOTIFICATION LIST ||============================== //

export default function NotificationList() {
    const [loading, setLoading] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [filteredNotifications, setFilteredNotifications] = useState([]);

    // Pagination
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalNotifications, setTotalNotifications] = useState(0);

    // Filters
    const [searchText, setSearchText] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [filterTarget, setFilterTarget] = useState('all');
    const [dateFrom, setDateFrom] = useState(null);
    const [dateTo, setDateTo] = useState(null);

    // Detail dialog
    const [openDetail, setOpenDetail] = useState(false);
    const [selectedNotification, setSelectedNotification] = useState(null);

    // Statistics
    const [statistics, setStatistics] = useState({
        total: 0,
        recipients: 0,
        readRate: 0,
        success: 0
    });

    // Load data when component mounts
    useEffect(() => {
        loadStatistics();
    }, []);

    // Reload notifications when filters or pagination change
    useEffect(() => {
        loadNotifications();
    }, [page, rowsPerPage, searchText, filterType, filterTarget, dateFrom, dateTo]);

    const loadNotifications = async () => {
        setLoading(true);
        try {
            const params = {
                page: page + 1,
                per_page: rowsPerPage,
                search: searchText || undefined,
                type: filterType !== 'all' ? filterType : undefined,
                target: filterTarget !== 'all' ? filterTarget : undefined,
                date_from: dateFrom ? dayjs(dateFrom).format('YYYY-MM-DD') : undefined,
                date_to: dateTo ? dayjs(dateTo).format('YYYY-MM-DD') : undefined
            };

            const response = await notificationService.getList(params);

            if (response.success) {
                setNotifications(response.data);
                setFilteredNotifications(response.data);

                // Update pagination total
                if (response.pagination) {
                    // Store total pages for pagination
                    setTotalNotifications(response.pagination.total);
                }
            }
            setLoading(false);
        } catch (error) {
            console.error('Error loading notifications:', error);
            setNotifications([]);
            setFilteredNotifications([]);
            setLoading(false);
        }
    };

    const loadStatistics = async () => {
        try {
            const response = await notificationService.getStatistics();
            if (response.success) {
                const stats = response.data;
                setStatistics({
                    total: stats.totalNotifications,
                    recipients: stats.totalRecipients,
                    readRate: stats.totalRecipients > 0 ? Math.round((stats.totalRead / stats.totalRecipients) * 100) : 0,
                    success: stats.successCount
                });
            }
        } catch (error) {
            console.error('Error loading statistics:', error);
        }
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleViewDetail = (notification) => {
        setSelectedNotification(notification);
        setOpenDetail(true);
    };

    const handleCloseDetail = () => {
        setOpenDetail(false);
        setSelectedNotification(null);
    };

    const handleResetFilters = () => {
        setSearchText('');
        setFilterType('all');
        setFilterTarget('all');
        setDateFrom(null);
        setDateTo(null);
    };

    const getTypeColor = (typeRaw) => {
        switch (typeRaw) {
            case 'huy':
                return 'error';
            case 'xac_nhan':
                return 'success';
            case 'thaydoi':
                return 'warning';
            case 'nhacnho':
                return 'info';
            case 'khac':
            default:
                return 'default';
        }
    };

    const getStatusColor = (status) => {
        return status === 'Thành công' ? 'success' : 'error';
    };

    return (
        <MainCard>
            <Grid container spacing={3}>
                {/* Header */}
                <Grid item xs={12}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <BellOutlined style={{ fontSize: '24px', color: '#1890ff' }} />
                            <Typography variant="h4">Danh sách thông báo đã gửi</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            <Tooltip title="Làm mới">
                                <IconButton onClick={loadNotifications} color="primary">
                                    <ReloadOutlined />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Xuất báo cáo">
                                <IconButton color="primary">
                                    <DownloadOutlined />
                                </IconButton>
                            </Tooltip>
                        </Box>
                    </Box>
                </Grid>

                {/* Filters */}
                <Grid item xs={12}>
                    <Paper sx={{ p: 2 }}>
                        <Grid container spacing={2} alignItems="center">
                            {/* Search */}
                            <Grid item xs={12} md={3}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    placeholder="Tìm kiếm theo tiêu đề, nội dung..."
                                    value={searchText}
                                    onChange={(e) => setSearchText(e.target.value)}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <SearchOutlined />
                                            </InputAdornment>
                                        )
                                    }}
                                />
                            </Grid>

                            {/* Type Filter */}
                            <Grid item xs={12} md={2}>
                                <FormControl fullWidth size="small">
                                    <InputLabel>Loại thông báo</InputLabel>
                                    <Select value={filterType} label="Loại thông báo" onChange={(e) => setFilterType(e.target.value)}>
                                        <MenuItem value="all">Tất cả</MenuItem>
                                        <MenuItem value="xac_nhan">Xác nhận</MenuItem>
                                        <MenuItem value="huy">Hủy</MenuItem>
                                        <MenuItem value="thaydoi">Thay đổi</MenuItem>
                                        <MenuItem value="nhacnho">Nhắc nhở</MenuItem>
                                        <MenuItem value="khac">Khác</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>

                            {/* Target Filter */}
                            <Grid item xs={12} md={2}>
                                <FormControl fullWidth size="small">
                                    <InputLabel>Đối tượng</InputLabel>
                                    <Select value={filterTarget} label="Đối tượng" onChange={(e) => setFilterTarget(e.target.value)}>
                                        <MenuItem value="all">Tất cả</MenuItem>
                                        <MenuItem value="toan_truong">Toàn trường</MenuItem>
                                        <MenuItem value="theo_khoa">Theo khoa</MenuItem>
                                        <MenuItem value="theo_nhom">Theo nhóm</MenuItem>
                                        <MenuItem value="ca_nhan">Cá nhân</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>

                            {/* Date From */}
                            <Grid item xs={12} md={2}>
                                <LocalizationProvider dateAdapter={AdapterDayjs}>
                                    <DatePicker
                                        label="Từ ngày"
                                        value={dateFrom}
                                        onChange={(newValue) => setDateFrom(newValue)}
                                        slotProps={{ textField: { size: 'small', fullWidth: true } }}
                                    />
                                </LocalizationProvider>
                            </Grid>

                            {/* Date To */}
                            <Grid item xs={12} md={2}>
                                <LocalizationProvider dateAdapter={AdapterDayjs}>
                                    <DatePicker
                                        label="Đến ngày"
                                        value={dateTo}
                                        onChange={(newValue) => setDateTo(newValue)}
                                        slotProps={{ textField: { size: 'small', fullWidth: true } }}
                                    />
                                </LocalizationProvider>
                            </Grid>

                            {/* Reset Button */}
                            <Grid item xs={12} md={1}>
                                <Button fullWidth variant="outlined" onClick={handleResetFilters} startIcon={<FilterOutlined />}>
                                    Reset
                                </Button>
                            </Grid>
                        </Grid>
                    </Paper>
                </Grid>

                {/* Statistics */}
                <Grid item xs={12}>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6} md={3}>
                            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: '#e3f2fd' }}>
                                <Typography variant="h3" color="primary">
                                    {statistics.total}
                                </Typography>
                                <Typography variant="body2" color="textSecondary">
                                    Tổng thông báo
                                </Typography>
                            </Paper>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: '#f3e5f5' }}>
                                <Typography variant="h3" color="secondary">
                                    {statistics.recipients}
                                </Typography>
                                <Typography variant="body2" color="textSecondary">
                                    Tổng người nhận
                                </Typography>
                            </Paper>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: '#e8f5e9' }}>
                                <Typography variant="h3" color="success.main">
                                    {statistics.success}
                                </Typography>
                                <Typography variant="body2" color="textSecondary">
                                    Gửi thành công
                                </Typography>
                            </Paper>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: '#fff3e0' }}>
                                <Typography variant="h3" color="warning.main">
                                    {statistics.readRate}%
                                </Typography>
                                <Typography variant="body2" color="textSecondary">
                                    Tỷ lệ đã đọc
                                </Typography>
                            </Paper>
                        </Grid>
                    </Grid>
                </Grid>

                {/* Table */}
                <Grid item xs={12}>
                    {loading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                            <CircularProgress />
                        </Box>
                    ) : filteredNotifications.length === 0 ? (
                        <Alert severity="info">Chưa có thông báo nào được gửi.</Alert>
                    ) : (
                        <Paper>
                            <TableContainer>
                                <Table>
                                    <TableHead>
                                        <TableRow sx={{ bgcolor: '#fafafa' }}>
                                            <TableCell>
                                                <strong>STT</strong>
                                            </TableCell>
                                            <TableCell>
                                                <strong>Tiêu đề</strong>
                                            </TableCell>
                                            <TableCell>
                                                <strong>Loại</strong>
                                            </TableCell>
                                            <TableCell>
                                                <strong>Đối tượng</strong>
                                            </TableCell>
                                            <TableCell align="center">
                                                <strong>Người nhận</strong>
                                            </TableCell>
                                            <TableCell align="center">
                                                <strong>Đã đọc</strong>
                                            </TableCell>
                                            <TableCell>
                                                <strong>Người gửi</strong>
                                            </TableCell>
                                            <TableCell>
                                                <strong>Thời gian</strong>
                                            </TableCell>
                                            <TableCell>
                                                <strong>Trạng thái</strong>
                                            </TableCell>
                                            <TableCell align="center">
                                                <strong>Thao tác</strong>
                                            </TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {notifications.map((notification, index) => (
                                            <TableRow key={notification.id} hover>
                                                <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                                                <TableCell>
                                                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                        {notification.title}
                                                    </Typography>
                                                    {notification.attachment && (
                                                        <Chip
                                                            size="small"
                                                            icon={<FileTextOutlined />}
                                                            label="Có đính kèm"
                                                            variant="outlined"
                                                            clickable
                                                            component="a"
                                                            href={notification.attachmentUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            onClick={(e) => e.stopPropagation()}
                                                            sx={{ mt: 0.5 }}
                                                        />
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <Chip label={notification.type} color={getTypeColor(notification.typeRaw)} size="small" />
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2">{notification.target}</Typography>
                                                    <Typography variant="caption" color="textSecondary">
                                                        {notification.targetDetails}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Chip label={notification.recipientCount} color="primary" variant="outlined" size="small" />
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Chip label={notification.readCount} color="success" variant="outlined" size="small" />
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2">{notification.sentBy}</Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2">{dayjs(notification.sentAt).format('DD/MM/YYYY')}</Typography>
                                                    <Typography variant="caption" color="textSecondary">
                                                        {dayjs(notification.sentAt).format('HH:mm')}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Chip label={notification.status} color={getStatusColor(notification.status)} size="small" />
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Tooltip title="Xem chi tiết">
                                                        <IconButton size="small" color="primary" onClick={() => handleViewDetail(notification)}>
                                                            <EyeOutlined />
                                                        </IconButton>
                                                    </Tooltip>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                            <TablePagination
                                component="div"
                                count={totalNotifications}
                                page={page}
                                onPageChange={handleChangePage}
                                rowsPerPage={rowsPerPage}
                                onRowsPerPageChange={handleChangeRowsPerPage}
                                rowsPerPageOptions={[5, 10, 25, 50]}
                                labelRowsPerPage="Số hàng mỗi trang:"
                                labelDisplayedRows={({ from, to, count }) => `${from}-${to} của ${count !== -1 ? count : `nhiều hơn ${to}`}`}
                            />
                        </Paper>
                    )}
                </Grid>
            </Grid>

            {/* Detail Dialog */}
            <Dialog open={openDetail} onClose={handleCloseDetail} maxWidth="md" fullWidth>
                <DialogTitle>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <BellOutlined style={{ fontSize: '20px' }} />
                        <Typography variant="h5">Chi tiết thông báo</Typography>
                    </Box>
                </DialogTitle>
                <DialogContent dividers>
                    {selectedNotification && (
                        <Grid container spacing={2}>
                            <Grid item xs={12}>
                                <Typography variant="h6" gutterBottom>
                                    {selectedNotification.title}
                                </Typography>
                                <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                                    <Chip label={selectedNotification.type} color={getTypeColor(selectedNotification.typeRaw)} size="small" />
                                    <Chip label={selectedNotification.status} color={getStatusColor(selectedNotification.status)} size="small" />
                                </Stack>
                            </Grid>

                            <Grid item xs={12}>
                                <Divider />
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <Typography variant="body2" color="textSecondary">
                                    Đối tượng nhận:
                                </Typography>
                                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                    {selectedNotification.target}
                                </Typography>
                                <Typography variant="caption" color="textSecondary">
                                    {selectedNotification.targetDetails}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <Typography variant="body2" color="textSecondary">
                                    Người gửi:
                                </Typography>
                                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                    {selectedNotification.sentBy}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <Typography variant="body2" color="textSecondary">
                                    Thời gian gửi:
                                </Typography>
                                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                    {dayjs(selectedNotification.sentAt).format('DD/MM/YYYY HH:mm:ss')}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <Typography variant="body2" color="textSecondary">
                                    Số người nhận:
                                </Typography>
                                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                    {selectedNotification.recipientCount} người
                                </Typography>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <Typography variant="body2" color="textSecondary">
                                    Đã đọc:
                                </Typography>
                                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                    {selectedNotification.readCount} / {selectedNotification.recipientCount}(
                                    {((selectedNotification.readCount / selectedNotification.recipientCount) * 100).toFixed(1)}%)
                                </Typography>
                            </Grid>

                            {selectedNotification.attachment && (
                                <Grid item xs={12} md={6}>
                                    <Typography variant="body2" color="textSecondary">
                                        Tệp đính kèm:
                                    </Typography>
                                    <Chip
                                        icon={<FileTextOutlined />}
                                        label={selectedNotification.attachment}
                                        color="primary"
                                        variant="outlined"
                                        clickable
                                        component="a"
                                        href={selectedNotification.attachmentUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        sx={{ mt: 0.5 }}
                                    />
                                </Grid>
                            )}

                            <Grid item xs={12}>
                                <Divider />
                            </Grid>

                            <Grid item xs={12}>
                                <Typography variant="body2" color="textSecondary" gutterBottom>
                                    Nội dung:
                                </Typography>
                                <Paper sx={{ p: 2, bgcolor: '#f5f5f5' }}>
                                    <Typography variant="body1">{selectedNotification.content}</Typography>
                                </Paper>
                            </Grid>
                        </Grid>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDetail}>Đóng</Button>
                </DialogActions>
            </Dialog>
        </MainCard>
    );
}
