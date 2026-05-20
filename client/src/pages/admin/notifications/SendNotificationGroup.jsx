import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    TextField,
    Typography,
    Alert,
    CircularProgress,
    Divider,
    Stack,
    Autocomplete,
    Radio,
    RadioGroup,
    FormControlLabel,
    FormLabel,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    IconButton
} from '@mui/material';
import { Formik } from 'formik';
import * as Yup from 'yup';

// project imports
import MainCard from 'components/MainCard';
import AnimateButton from 'components/@extended/AnimateButton';
import notificationService from 'api/notificationService';

// icons
import {
    SendOutlined,
    BellOutlined,
    UserOutlined,
    TeamOutlined,
    FileTextOutlined,
    CloseOutlined,
    CheckCircleOutlined,
    DeleteOutlined,
    ApartmentOutlined
} from '@ant-design/icons';

// Validation schema
const validationSchema = Yup.object({
    title: Yup.string().required('Vui lòng nhập tiêu đề thông báo'),
    message: Yup.string().required('Vui lòng nhập nội dung thông báo'),
    type: Yup.string().required('Vui lòng chọn loại thông báo'),
    targetType: Yup.string().required('Vui lòng chọn đối tượng nhận')
});

// ==============================|| ADMIN - SEND NOTIFICATION GROUP ||============================== //

export default function SendNotificationGroup() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [successData, setSuccessData] = useState(null);
    const [error, setError] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);

    // Data from API
    const [departments, setDepartments] = useState([]);
    const [users, setUsers] = useState([]);
    const [loadingDepartments, setLoadingDepartments] = useState(false);
    const [loadingUsers, setLoadingUsers] = useState(false);

    // Target selection
    const [targetType, setTargetType] = useState('department'); // department, role, individual
    const [selectedDepartments, setSelectedDepartments] = useState([]);
    const [selectedRole, setSelectedRole] = useState('');
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [recipientCount, setRecipientCount] = useState(0);

    // Load departments on mount
    useEffect(() => {
        loadDepartments();
    }, []);

    const loadDepartments = async () => {
        setLoadingDepartments(true);
        try {
            const response = await notificationService.getDepartments();
            if (response.success) {
                setDepartments(response.data);
            }
        } catch (err) {
            console.error('Error loading departments:', err);
        } finally {
            setLoadingDepartments(false);
        }
    };

    // Debounce timer ref
    const searchTimerRef = useRef(null);

    // Debounced user search function
    const debouncedUserSearch = useCallback((searchQuery) => {
        // Clear previous timer
        if (searchTimerRef.current) {
            clearTimeout(searchTimerRef.current);
        }

        // If query is too short, clear results
        if (!searchQuery || searchQuery.length < 2) {
            setUsers([]);
            setLoadingUsers(false);
            return;
        }

        // Set loading state immediately
        setLoadingUsers(true);

        // Set new timer
        searchTimerRef.current = setTimeout(async () => {
            try {
                const response = await notificationService.searchUsers(searchQuery);
                if (response.success) {
                    setUsers(response.data);
                }
            } catch (err) {
                console.error('Error searching users:', err);
                setUsers([]);
            } finally {
                setLoadingUsers(false);
            }
        }, 500); // Wait 500ms after user stops typing
    }, []);

    // Cleanup timer on unmount
    useEffect(() => {
        return () => {
            if (searchTimerRef.current) {
                clearTimeout(searchTimerRef.current);
            }
        };
    }, []);

    // Update recipient count
    useEffect(() => {
        let count = 0;

        if (targetType === 'department') {
            // Just show number of departments selected, actual count will be from backend
            count = selectedDepartments.length > 0 ? selectedDepartments.length : 0;
        } else if (targetType === 'role') {
            // Show 1 if role selected (actual count from backend)
            count = selectedRole ? 1 : 0;
        } else if (targetType === 'individual') {
            count = selectedUsers.length;
        }

        setRecipientCount(count);
    }, [targetType, selectedDepartments, selectedRole, selectedUsers]);

    const handleFileSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            if (file.size > 10 * 1024 * 1024) {
                setError('File không được vượt quá 10MB');
                return;
            }
            setSelectedFile(file);
            setError(null);
        }
    };

    const handleRemoveFile = () => {
        setSelectedFile(null);
    };

    const handleRemoveUser = (userId) => {
        setSelectedUsers(selectedUsers.filter((user) => user.id !== userId));
    };

    const handleSubmit = async (values, { resetForm }) => {
        // Validate target selection
        if (targetType === 'department' && selectedDepartments.length === 0) {
            setError('Vui lòng chọn ít nhất một khoa');
            return;
        }
        if (targetType === 'role' && !selectedRole) {
            setError('Vui lòng chọn vai trò');
            return;
        }
        if (targetType === 'individual' && selectedUsers.length === 0) {
            setError('Vui lòng chọn ít nhất một người nhận');
            return;
        }

        setLoading(true);
        setError(null);
        setSuccess(false);

        try {
            const requestData = {
                title: values.title,
                message: values.message,
                type: values.type,
                targetType: targetType,
                attachment: selectedFile
            };

            // Add target-specific data
            if (targetType === 'department') {
                requestData.departmentIds = selectedDepartments.map((d) => d.id);
            } else if (targetType === 'role') {
                requestData.role = selectedRole;
            } else if (targetType === 'individual') {
                requestData.userIds = selectedUsers.map((u) => u.id);
            }

            console.log('Submitting notification:', requestData);

            const response = await notificationService.sendToGroup(requestData);

            if (response.success) {
                setSuccess(true);
                setSuccessData(response.data);
                resetForm();
                setSelectedFile(null);
                setSelectedDepartments([]);
                setSelectedRole('');
                setSelectedUsers([]);

                // Redirect to notification list after 2 seconds
                setTimeout(() => {
                    navigate('/admin/notifications');
                }, 2000);
            } else {
                setError(response.message || 'Có lỗi xảy ra khi gửi thông báo');
            }
        } catch (err) {
            console.error('Error sending notification:', err);

            // Handle specific error codes
            if (err.response?.status === 422) {
                const errors = err.response.data.errors;
                const errorMessages = Object.values(errors).flat();
                setError(errorMessages.join(', '));
            } else if (err.response?.status === 409) {
                setError('Thông báo này đã được gửi trong vòng 1 phút trước. Vui lòng đợi.');
            } else if (err.response?.status === 400) {
                setError('Không tìm thấy người nhận phù hợp.');
            } else {
                setError(err.response?.data?.message || 'Có lỗi xảy ra khi gửi thông báo. Vui lòng thử lại.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <MainCard>
            <Stack spacing={3}>
                {/* Header */}
                <Box>
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                        <BellOutlined style={{ fontSize: '24px', color: '#1890ff' }} />
                        <Typography variant="h4">Gửi thông báo theo nhóm/cá nhân</Typography>
                    </Stack>
                    <Alert severity="info" icon={<TeamOutlined />}>
                        Gửi thông báo đến một khoa, nhóm đối tượng hoặc cá nhân cụ thể trong hệ thống.
                    </Alert>
                </Box>

                {/* Recipient Count */}
                <Card sx={{ bgcolor: recipientCount > 0 ? '#e8f5e9' : '#f5f5f5' }}>
                    <CardContent>
                        <Stack direction="row" alignItems="center" spacing={2}>
                            <SendOutlined style={{ fontSize: '32px', color: recipientCount > 0 ? '#2e7d32' : '#757575' }} />
                            <Box>
                                <Typography variant="h3" sx={{ color: recipientCount > 0 ? '#2e7d32' : '#757575' }}>
                                    {targetType === 'department' && recipientCount > 0
                                        ? `${recipientCount} khoa`
                                        : targetType === 'role' && recipientCount > 0
                                            ? selectedRole === 'teacher'
                                                ? 'Tất cả GV'
                                                : 'Tất cả SV'
                                            : targetType === 'individual'
                                                ? `${recipientCount} người`
                                                : '0'}
                                </Typography>
                                <Typography variant="body2" color="textSecondary">
                                    {recipientCount > 0 ? 'Đã chọn' : 'Chưa chọn đối tượng nhận'}
                                </Typography>
                            </Box>
                        </Stack>
                    </CardContent>
                </Card>

                {/* Target Selection */}
                <Paper sx={{ p: 3 }}>
                    <Typography variant="h5" gutterBottom>
                        Chọn đối tượng nhận
                    </Typography>
                    <Divider sx={{ mb: 3 }} />

                    <Stack spacing={3}>
                        <FormControl component="fieldset">
                            <FormLabel component="legend">Loại đối tượng *</FormLabel>
                            <RadioGroup value={targetType} onChange={(e) => setTargetType(e.target.value)}>
                                <FormControlLabel
                                    value="department"
                                    control={<Radio />}
                                    label={
                                        <Stack direction="row" alignItems="center" spacing={1}>
                                            <ApartmentOutlined />
                                            <span>Theo khoa</span>
                                        </Stack>
                                    }
                                />
                                <FormControlLabel
                                    value="role"
                                    control={<Radio />}
                                    label={
                                        <Stack direction="row" alignItems="center" spacing={1}>
                                            <TeamOutlined />
                                            <span>Theo vai trò (Giảng viên/Sinh viên)</span>
                                        </Stack>
                                    }
                                />
                                <FormControlLabel
                                    value="individual"
                                    control={<Radio />}
                                    label={
                                        <Stack direction="row" alignItems="center" spacing={1}>
                                            <UserOutlined />
                                            <span>Cá nhân cụ thể</span>
                                        </Stack>
                                    }
                                />
                            </RadioGroup>
                        </FormControl>

                        {/* Department Selection */}
                        {targetType === 'department' && (
                            <Autocomplete
                                multiple
                                options={departments}
                                loading={loadingDepartments}
                                getOptionLabel={(option) => option.label || option.name}
                                value={selectedDepartments}
                                onChange={(event, newValue) => setSelectedDepartments(newValue)}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="Chọn khoa *"
                                        placeholder="Tìm và chọn khoa..."
                                        InputProps={{
                                            ...params.InputProps,
                                            endAdornment: (
                                                <>
                                                    {loadingDepartments ? <CircularProgress color="inherit" size={20} /> : null}
                                                    {params.InputProps.endAdornment}
                                                </>
                                            )
                                        }}
                                    />
                                )}
                                renderTags={(value, getTagProps) =>
                                    value.map((option, index) => <Chip key={option.id} label={option.name} {...getTagProps({ index })} color="primary" />)
                                }
                            />
                        )}

                        {/* Role Selection */}
                        {targetType === 'role' && (
                            <FormControl fullWidth>
                                <InputLabel>Chọn vai trò *</InputLabel>
                                <Select value={selectedRole} label="Chọn vai trò *" onChange={(e) => setSelectedRole(e.target.value)}>
                                    <MenuItem value="teacher">
                                        <Stack direction="row" justifyContent="space-between" sx={{ width: '100%' }}>
                                            <span>Giảng viên</span>
                                        </Stack>
                                    </MenuItem>
                                    <MenuItem value="student">
                                        <Stack direction="row" justifyContent="space-between" sx={{ width: '100%' }}>
                                            <span>Sinh viên</span>
                                        </Stack>
                                    </MenuItem>
                                </Select>
                            </FormControl>
                        )}

                        {/* Individual Selection */}
                        {targetType === 'individual' && (
                            <Stack spacing={2}>
                                <Autocomplete
                                    multiple
                                    options={users}
                                    loading={loadingUsers}
                                    getOptionLabel={(option) => option.label || `${option.name} (${option.email})`}
                                    value={selectedUsers}
                                    onChange={(event, newValue) => setSelectedUsers(newValue)}
                                    onInputChange={(event, newInputValue, reason) => {
                                        // Only trigger search on user input, not on selection/clear
                                        if (reason === 'input') {
                                            debouncedUserSearch(newInputValue);
                                        }
                                    }}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            label="Chọn người nhận *"
                                            placeholder="Nhập tên hoặc email để tìm..."
                                            helperText="Nhập ít nhất 2 ký tự để tìm kiếm"
                                            InputProps={{
                                                ...params.InputProps,
                                                endAdornment: (
                                                    <>
                                                        {loadingUsers ? <CircularProgress color="inherit" size={20} /> : null}
                                                        {params.InputProps.endAdornment}
                                                    </>
                                                )
                                            }}
                                        />
                                    )}
                                    noOptionsText={loadingUsers ? 'Đang tìm kiếm...' : 'Nhập ít nhất 2 ký tự để tìm kiếm'}
                                />

                                {selectedUsers.length > 0 && (
                                    <Paper sx={{ p: 2, bgcolor: '#fafafa', border: '1px solid #e0e0e0' }}>
                                        <Typography variant="subtitle2" gutterBottom>
                                            👥 Danh sách người nhận ({selectedUsers.length})
                                        </Typography>
                                        <List dense>
                                            {selectedUsers.map((user) => (
                                                <ListItem key={user.id}>
                                                    <ListItemText primary={user.name} secondary={user.email} />
                                                    <ListItemSecondaryAction>
                                                        <IconButton edge="end" size="small" onClick={() => handleRemoveUser(user.id)}>
                                                            <DeleteOutlined />
                                                        </IconButton>
                                                    </ListItemSecondaryAction>
                                                </ListItem>
                                            ))}
                                        </List>
                                    </Paper>
                                )}
                            </Stack>
                        )}
                    </Stack>
                </Paper>

                {/* Form */}
                <Formik
                    initialValues={{
                        title: '',
                        message: '',
                        type: 'Chung',
                        targetType: targetType
                    }}
                    validationSchema={validationSchema}
                    onSubmit={handleSubmit}
                    enableReinitialize
                >
                    {({ values, errors, touched, handleChange, handleBlur, handleSubmit, setFieldValue }) => {
                        // Update targetType in formik when radio changes
                        // eslint-disable-next-line react-hooks/rules-of-hooks
                        useEffect(() => {
                            setFieldValue('targetType', targetType);
                        }, [targetType, setFieldValue]);

                        return (
                            <form onSubmit={handleSubmit}>
                                <Paper sx={{ p: 3 }}>
                                    <Typography variant="h5" gutterBottom>
                                        Thông tin thông báo
                                    </Typography>
                                    <Divider sx={{ mb: 3 }} />

                                    <Stack spacing={3}>
                                        {/* Title */}
                                        <TextField
                                            fullWidth
                                            label="Tiêu đề thông báo *"
                                            name="title"
                                            value={values.title}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            error={touched.title && Boolean(errors.title)}
                                            helperText={touched.title && errors.title}
                                            placeholder="Nhập tiêu đề ngắn gọn, súc tích"
                                        />

                                        {/* Type & File Upload */}
                                        <Grid container spacing={2}>
                                            <Grid item xs={12} md={6}>
                                                <FormControl fullWidth error={touched.type && Boolean(errors.type)}>
                                                    <InputLabel>Loại thông báo *</InputLabel>
                                                    <Select name="type" value={values.type} label="Loại thông báo *" onChange={handleChange} onBlur={handleBlur}>
                                                        <MenuItem value="Chung">
                                                            <Stack direction="row" alignItems="center" spacing={1}>
                                                                <Chip label="Chung" size="small" />
                                                                <span>Thông báo chung</span>
                                                            </Stack>
                                                        </MenuItem>
                                                        <MenuItem value="Lịch học">
                                                            <Stack direction="row" alignItems="center" spacing={1}>
                                                                <Chip label="Lịch học" color="warning" size="small" />
                                                                <span>Lịch học</span>
                                                            </Stack>
                                                        </MenuItem>
                                                        <MenuItem value="Sự kiện">
                                                            <Stack direction="row" alignItems="center" spacing={1}>
                                                                <Chip label="Sự kiện" color="info" size="small" />
                                                                <span>Sự kiện</span>
                                                            </Stack>
                                                        </MenuItem>
                                                        <MenuItem value="Học vụ">
                                                            <Stack direction="row" alignItems="center" spacing={1}>
                                                                <Chip label="Học vụ" color="secondary" size="small" />
                                                                <span>Học vụ</span>
                                                            </Stack>
                                                        </MenuItem>
                                                        <MenuItem value="Khẩn">
                                                            <Stack direction="row" alignItems="center" spacing={1}>
                                                                <Chip label="Khẩn" color="error" size="small" />
                                                                <span>Khẩn cấp</span>
                                                            </Stack>
                                                        </MenuItem>
                                                    </Select>
                                                    {touched.type && errors.type && (
                                                        <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                                                            {errors.type}
                                                        </Typography>
                                                    )}
                                                </FormControl>
                                            </Grid>

                                            <Grid item xs={12} md={6}>
                                                <Box>
                                                    <input
                                                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                                        style={{ display: 'none' }}
                                                        id="attachment-file"
                                                        type="file"
                                                        onChange={handleFileSelect}
                                                    />
                                                    <label htmlFor="attachment-file">
                                                        <Button variant="outlined" component="span" startIcon={<FileTextOutlined />} fullWidth sx={{ height: '56px' }}>
                                                            {selectedFile ? 'Thay đổi file' : 'Chọn file đính kèm'}
                                                        </Button>
                                                    </label>

                                                    {selectedFile && (
                                                        <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1 }}>
                                                            <Chip
                                                                label={selectedFile.name}
                                                                onDelete={handleRemoveFile}
                                                                color="primary"
                                                                variant="outlined"
                                                                deleteIcon={<CloseOutlined />}
                                                            />
                                                            <Typography variant="caption" color="textSecondary">
                                                                ({(selectedFile.size / 1024).toFixed(2)} KB)
                                                            </Typography>
                                                        </Stack>
                                                    )}

                                                    <Typography variant="caption" color="textSecondary" sx={{ mt: 0.5, display: 'block' }}>
                                                        Hỗ trợ: PDF, DOC, DOCX, JPG, PNG (Tối đa 10MB)
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                        </Grid>

                                        {/* Message */}
                                        <TextField
                                            fullWidth
                                            multiline
                                            rows={8}
                                            label="Nội dung thông báo *"
                                            name="message"
                                            value={values.message}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            error={touched.message && Boolean(errors.message)}
                                            helperText={touched.message && errors.message}
                                            placeholder="Nhập nội dung chi tiết của thông báo..."
                                        />

                                        {/* Preview */}
                                        {(values.title || values.message) && (
                                            <Paper sx={{ p: 2.5, bgcolor: '#fafafa', border: '1px solid #e0e0e0' }}>
                                                <Typography variant="subtitle2" gutterBottom color="textSecondary">
                                                    📋 Xem trước thông báo
                                                </Typography>
                                                <Divider sx={{ my: 1.5 }} />
                                                {values.title && (
                                                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                                                        {values.title}
                                                    </Typography>
                                                )}
                                                <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap">
                                                    {values.type && (
                                                        <Chip
                                                            label={values.type}
                                                            color={
                                                                values.type === 'Khẩn'
                                                                    ? 'error'
                                                                    : values.type === 'Sự kiện'
                                                                        ? 'info'
                                                                        : values.type === 'Lịch học'
                                                                            ? 'warning'
                                                                            : values.type === 'Học vụ'
                                                                                ? 'secondary'
                                                                                : 'default'
                                                            }
                                                            size="small"
                                                        />
                                                    )}
                                                    {targetType === 'department' &&
                                                        selectedDepartments.map((dept) => <Chip key={dept.id} label={dept.name} color="primary" size="small" />)}
                                                    {targetType === 'role' && selectedRole && (
                                                        <Chip label={selectedRole === 'teacher' ? 'Giảng viên' : 'Sinh viên'} color="primary" size="small" />
                                                    )}
                                                    {targetType === 'individual' && <Chip label={`${selectedUsers.length} người`} color="primary" size="small" />}
                                                </Stack>
                                                {values.message && (
                                                    <Typography variant="body2" sx={{ whiteSpace: 'pre-line', lineHeight: 1.7 }}>
                                                        {values.message}
                                                    </Typography>
                                                )}
                                                {selectedFile && (
                                                    <Box sx={{ mt: 2, pt: 2, borderTop: '1px dashed #e0e0e0' }}>
                                                        <Chip icon={<FileTextOutlined />} label={selectedFile.name} color="primary" variant="outlined" size="small" />
                                                    </Box>
                                                )}
                                            </Paper>
                                        )}

                                        {/* Success Message */}
                                        {success && (
                                            <Alert severity="success" icon={<CheckCircleOutlined />} onClose={() => setSuccess(false)}>
                                                <strong>Gửi thông báo thành công!</strong>
                                                {successData && (
                                                    <>
                                                        <br />
                                                        Đã gửi đến {successData.recipientCount} người
                                                        {successData.targetDetails && ` - ${successData.targetDetails}`}
                                                    </>
                                                )}
                                            </Alert>
                                        )}

                                        {/* Error Message */}
                                        {error && (
                                            <Alert severity="error" onClose={() => setError(null)}>
                                                {error}
                                            </Alert>
                                        )}

                                        {/* Submit Button */}
                                        <Stack direction="row" justifyContent="flex-end" spacing={2}>
                                            <AnimateButton>
                                                <Button
                                                    variant="contained"
                                                    type="submit"
                                                    disabled={loading || recipientCount === 0}
                                                    startIcon={loading ? <CircularProgress size={20} /> : <SendOutlined />}
                                                    size="large"
                                                >
                                                    {loading
                                                        ? 'Đang gửi...'
                                                        : targetType === 'department' && recipientCount > 0
                                                            ? `Gửi đến ${recipientCount} khoa`
                                                            : targetType === 'role' && recipientCount > 0
                                                                ? `Gửi đến ${selectedRole === 'teacher' ? 'giảng viên' : 'sinh viên'}`
                                                                : targetType === 'individual' && recipientCount > 0
                                                                    ? `Gửi đến ${recipientCount} người`
                                                                    : 'Gửi thông báo'}
                                                </Button>
                                            </AnimateButton>
                                        </Stack>
                                    </Stack>
                                </Paper>
                            </form>
                        );
                    }}
                </Formik>
            </Stack>
        </MainCard>
    );
}
