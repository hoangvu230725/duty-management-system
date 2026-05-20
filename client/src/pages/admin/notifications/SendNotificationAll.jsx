import { useState } from 'react';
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
    IconButton,
    Stack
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
    CheckCircleOutlined
} from '@ant-design/icons';

// Validation schema
const validationSchema = Yup.object({
    title: Yup.string().required('Vui lòng nhập tiêu đề thông báo'),
    message: Yup.string().required('Vui lòng nhập nội dung thông báo'),
    type: Yup.string().required('Vui lòng chọn loại thông báo')
});

// ==============================|| ADMIN - SEND NOTIFICATION ALL ||============================== //

export default function SendNotificationAll() {
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);

    const handleFileSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            // Validate file size (max 10MB)
            if (file.size > 10 * 1024 * 1024) {
                setError('Tệp đính kèm vượt quá dung lượng cho phép (tối đa 10MB)');
                event.target.value = null;
                return;
            }
            setSelectedFile(file);
            setError(null);
        }
    };

    const handleRemoveFile = () => {
        setSelectedFile(null);
    };

    const handleSubmit = async (values, { resetForm }) => {
        setLoading(true);
        setError(null);
        setSuccess(false);

        try {
            // Map frontend type to backend type
            const typeMapping = {
                Chung: 'khac',
                'Lịch học': 'nhacnho',
                'Sự kiện': 'khac',
                'Học vụ': 'khac',
                Khẩn: 'huy'
            };

            const data = {
                title: values.title,
                message: values.message,
                type: typeMapping[values.type] || 'khac',
                attachment: selectedFile
            };

            const response = await notificationService.sendToAll(data);

            if (response.success) {
                setSuccess(true);
                resetForm();
                setSelectedFile(null);

                // Auto hide success message after 5 seconds
                setTimeout(() => {
                    setSuccess(false);
                }, 5000);
            } else {
                setError(response.message || 'Có lỗi xảy ra khi gửi thông báo.');
            }
        } catch (err) {
            console.error('Error sending notification:', err);

            // Handle validation errors
            if (err.response?.status === 422) {
                const errors = err.response.data.errors;
                const errorMessages = Object.values(errors).flat();
                setError(errorMessages.join(', '));
            }
            // Handle duplicate notification
            else if (err.response?.status === 409) {
                setError(err.response.data.message || 'Thông báo tương tự đã được gửi gần đây.');
            }
            // Handle forbidden
            else if (err.response?.status === 403) {
                setError('Bạn không có quyền gửi thông báo toàn trường.');
            }
            // Handle no recipients
            else if (err.response?.status === 400) {
                setError(err.response.data.message || 'Không có người nhận phù hợp để gửi.');
            }
            // General error
            else {
                setError(err.response?.data?.message || 'Gửi thông báo thất bại, vui lòng thử lại sau.');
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
                        <Typography variant="h4">Gửi thông báo toàn trường</Typography>
                    </Stack>
                    <Alert severity="info" icon={<TeamOutlined />}>
                        Thông báo sẽ được gửi đến <strong>tất cả giảng viên và sinh viên</strong> trong hệ thống.
                    </Alert>
                </Box>

                {/* Form */}
                <Formik
                    initialValues={{
                        title: '',
                        message: '',
                        type: 'Chung'
                    }}
                    validationSchema={validationSchema}
                    onSubmit={handleSubmit}
                >
                    {({ values, errors, touched, handleChange, handleBlur, handleSubmit }) => (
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
                                            {values.type && (
                                                <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap">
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
                                                    <Chip label="Toàn trường" color="primary" size="small" />
                                                </Stack>
                                            )}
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
                                            <strong>Gửi thông báo thành công!</strong> Thông báo đã được gửi đến tất cả giảng viên và sinh viên.
                                        </Alert>
                                    )}

                                    {/* Error Message */}
                                    {error && (
                                        <Alert severity="error" onClose={() => setError(null)}>
                                            {error}
                                        </Alert>
                                    )}

                                    {/* Submit Button */}
                                    <Stack direction="row" spacing={2}>
                                        <AnimateButton>
                                            <Button
                                                variant="contained"
                                                type="submit"
                                                disabled={loading}
                                                startIcon={loading ? <CircularProgress size={20} /> : <SendOutlined />}
                                                size="large"
                                            >
                                                {loading ? 'Đang gửi...' : 'Gửi thông báo'}
                                            </Button>
                                        </AnimateButton>
                                    </Stack>
                                </Stack>
                            </Paper>
                        </form>
                    )}
                </Formik>
            </Stack>
        </MainCard>
    );
}
