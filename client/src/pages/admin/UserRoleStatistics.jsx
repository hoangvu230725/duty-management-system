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
    Alert,
    Grid,
    Card,
    CardContent,
    CircularProgress,
    Divider
} from '@mui/material';
import { PieChart } from '@mui/x-charts';
import { UserOutlined, TeamOutlined, SafetyOutlined } from '@ant-design/icons';

// Mock data for demonstration
const mockData = {
    success: true,
    data: {
        student: 1250,
        teacher: 85,
        admin: 5
    }
};

// Mock data for error scenario (uncomment to test)
// const mockData = {
//     success: false,
//     message: 'Không thể tải thống kê tài khoản, vui lòng thử lại sau.'
// };

// Mock data for empty scenario (uncomment to test)
// const mockData = {
//     success: true,
//     data: {
//         student: 0,
//         teacher: 0,
//         admin: 0
//     }
// };

const UserRoleStatistics = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Role configuration
    const roleConfig = {
        student: {
            label: 'Sinh viên',
            color: '#1976d2',
            icon: <UserOutlined style={{ fontSize: '32px', color: '#1976d2' }} />
        },
        teacher: {
            label: 'Giảng viên',
            color: '#2e7d32',
            icon: <TeamOutlined style={{ fontSize: '32px', color: '#2e7d32' }} />
        },
        admin: {
            label: 'Admin',
            color: '#d32f2f',
            icon: <SafetyOutlined style={{ fontSize: '32px', color: '#d32f2f' }} />
        }
    };

    useEffect(() => {
        // Simulate API call
        const fetchData = async () => {
            setLoading(true);
            setError('');

            try {
                // Simulate network delay
                await new Promise(resolve => setTimeout(resolve, 1000));

                // In real application, replace with actual API call:
                // const response = await axios.get('/api/admin/user-statistics/by-role');
                // const result = response.data;

                const result = mockData;

                if (!result.success) {
                    setError(result.message || 'Không thể tải thống kê tài khoản, vui lòng thử lại sau.');
                    setData(null);
                } else {
                    // Validate data format
                    if (!result.data || typeof result.data !== 'object') {
                        setError('Dữ liệu không đúng định dạng');
                        setData(null);
                    } else {
                        setData(result.data);
                    }
                }
            } catch (err) {
                setError('Không thể tải thống kê tài khoản, vui lòng thử lại sau.');
                setData(null);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Calculate total users
    const getTotalUsers = () => {
        if (!data) return 0;
        return (data.student || 0) + (data.teacher || 0) + (data.admin || 0);
    };

    // Prepare data for pie chart
    const getPieChartData = () => {
        if (!data) return [];

        const chartData = [];
        Object.keys(roleConfig).forEach((role) => {
            const count = data[role] || 0;
            if (count > 0) {
                chartData.push({
                    id: role,
                    value: count,
                    label: roleConfig[role].label,
                    color: roleConfig[role].color
                });
            }
        });

        return chartData;
    };

    // Calculate percentage
    const getPercentage = (count) => {
        const total = getTotalUsers();
        if (total === 0) return '0%';
        return `${((count / total) * 100).toFixed(1)}%`;
    };

    // Render loading state
    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
                <CircularProgress />
            </Box>
        );
    }

    // Render error state
    if (error) {
        return (
            <Box sx={{ p: 3 }}>
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            </Box>
        );
    }

    const totalUsers = getTotalUsers();
    const pieChartData = getPieChartData();

    // Render empty state
    if (totalUsers === 0) {
        return (
            <Box sx={{ p: 3 }}>
                <Typography variant="h4" gutterBottom>
                    Thống kê tài khoản theo vai trò
                </Typography>
                <Alert severity="info" sx={{ mt: 2 }}>
                    Không có dữ liệu tài khoản nào trong hệ thống.
                </Alert>
            </Box>
        );
    }

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom>
                Thống kê tài khoản theo vai trò
            </Typography>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Tổng quan số lượng tài khoản trong hệ thống được phân loại theo vai trò
            </Typography>

            {/* Summary Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                {Object.keys(roleConfig).map((role) => {
                    const count = data[role] || 0;
                    const config = roleConfig[role];

                    return (
                        <Grid item xs={12} sm={6} md={4} key={role}>
                            <Card sx={{
                                height: '100%',
                                transition: 'transform 0.2s, box-shadow 0.2s',
                                '&:hover': {
                                    transform: 'translateY(-4px)',
                                    boxShadow: 4
                                }
                            }}>
                                <CardContent>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                        {config.icon}
                                        <Typography variant="h6" sx={{ ml: 2 }}>
                                            {config.label}
                                        </Typography>
                                    </Box>
                                    <Typography variant="h3" sx={{ color: config.color, fontWeight: 'bold' }}>
                                        {count.toLocaleString()}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                        {getPercentage(count)} tổng số tài khoản
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    );
                })}
            </Grid>

            {/* Total Summary */}
            <Paper sx={{ p: 3, mb: 4, bgcolor: '#f5f5f5' }}>
                <Typography variant="h6" color="primary" gutterBottom>
                    Tổng kết
                </Typography>
                <Typography variant="h4">
                    Tổng số tài khoản trong hệ thống: <strong>{totalUsers.toLocaleString()}</strong>
                </Typography>
            </Paper>

            {/* Statistics Table and Chart */}
            <Grid container spacing={3}>
                {/* Table */}
                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 3 }}>
                        <Typography variant="h6" gutterBottom>
                            Bảng thống kê chi tiết
                        </Typography>
                        <Divider sx={{ mb: 2 }} />
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell><strong>Vai trò</strong></TableCell>
                                        <TableCell align="right"><strong>Số lượng</strong></TableCell>
                                        <TableCell align="right"><strong>Tỷ lệ</strong></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {Object.keys(roleConfig).map((role) => {
                                        const count = data[role] || 0;
                                        const config = roleConfig[role];

                                        return (
                                            <TableRow key={role} hover>
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                        <Box
                                                            sx={{
                                                                width: 12,
                                                                height: 12,
                                                                borderRadius: '50%',
                                                                bgcolor: config.color,
                                                                mr: 1
                                                            }}
                                                        />
                                                        {config.label}
                                                    </Box>
                                                </TableCell>
                                                <TableCell align="right">
                                                    <Typography variant="body1" fontWeight="bold">
                                                        {count.toLocaleString()}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell align="right">
                                                    <Typography variant="body2" color="text.secondary">
                                                        {getPercentage(count)}
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                    <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                                        <TableCell><strong>Tổng cộng</strong></TableCell>
                                        <TableCell align="right">
                                            <Typography variant="body1" fontWeight="bold">
                                                {totalUsers.toLocaleString()}
                                            </Typography>
                                        </TableCell>
                                        <TableCell align="right">
                                            <Typography variant="body2">100%</Typography>
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Grid>

                {/* Pie Chart */}
                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 3, height: '100%' }}>
                        <Typography variant="h6" gutterBottom>
                            Biểu đồ phân bổ tài khoản
                        </Typography>
                        <Divider sx={{ mb: 2 }} />
                        <Box sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            minHeight: 400
                        }}>
                            {pieChartData.length > 0 ? (
                                <PieChart
                                    series={[
                                        {
                                            data: pieChartData,
                                            highlightScope: { faded: 'global', highlighted: 'item' },
                                            faded: { innerRadius: 30, additionalRadius: -30, color: 'gray' },
                                            arcLabel: (item) => `${((item.value / totalUsers) * 100).toFixed(1)}%`,
                                            arcLabelMinAngle: 35,
                                        }
                                    ]}
                                    width={400}
                                    height={400}
                                    slotProps={{
                                        legend: {
                                            direction: 'column',
                                            position: { vertical: 'middle', horizontal: 'right' },
                                            padding: 0,
                                            itemMarkWidth: 12,
                                            itemMarkHeight: 12,
                                            markGap: 8,
                                            itemGap: 8,
                                        }
                                    }}
                                />
                            ) : (
                                <Alert severity="info">
                                    Không có dữ liệu để hiển thị biểu đồ
                                </Alert>
                            )}
                        </Box>
                    </Paper>
                </Grid>
            </Grid>

            {/* Additional Notes */}
            <Paper sx={{ p: 2, mt: 3, bgcolor: '#e3f2fd' }}>
                <Typography variant="body2" color="text.secondary">
                    <strong>Lưu ý:</strong> Thống kê này chỉ bao gồm các tài khoản đang hoạt động,
                    không tính các tài khoản đã bị xóa khỏi hệ thống.
                </Typography>
            </Paper>
        </Box>
    );
};

export default UserRoleStatistics;
