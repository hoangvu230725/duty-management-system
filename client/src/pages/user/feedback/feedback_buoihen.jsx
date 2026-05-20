import React, { useState } from "react";
import "./feedback_buoihen.css";
import {
  Card,
  CardContent,
  Typography,
  RadioGroup,
  FormControlLabel,
  Radio,
  TextField,
  Button,
  Box
} from "@mui/material";

export default function FeedbackAppointment() {
  const [rating, setRating] = useState("");
  const [comment, setComment] = useState("");

  return (
    <Box sx={{ width: "520px", margin: "30px auto" }}>
      <Card className="fb-container">
        <Typography variant="h5" align="center" fontWeight="bold" mb={2}>
          Đánh giá sau buổi hẹn
        </Typography>

        <Card variant="outlined" sx={{ mb: 2 }}>
          <CardContent>
            <Typography fontWeight="bold">
              Giảng viên:{" "}
              <Typography component="span" fontWeight="normal">
                Phan Thanh Nhuận
              </Typography>
            </Typography>

            <Typography fontWeight="bold">
              Ngày hẹn:{" "}
              <Typography component="span" fontWeight="normal">
                01/10/2025
              </Typography>
            </Typography>

            <Typography fontWeight="bold">
              Phòng:{" "}
              <Typography component="span" fontWeight="normal">
                B202B
              </Typography>
            </Typography>

            <Typography fontWeight="bold">
              Trạng thái:{" "}
              <Typography component="span" fontWeight="normal" color="green">
                Đã hoàn thành
              </Typography>
            </Typography>
          </CardContent>
        </Card>

        <Typography fontWeight="bold" mb={1}>
          Đánh giá buổi hẹn
        </Typography>

        <RadioGroup
          row
          value={rating}
          onChange={(e) => setRating(e.target.value)}
          className="fb-rating-row"
        >
          <FormControlLabel value="1" control={<Radio />} label="1 Tệ" />
          <FormControlLabel value="2" control={<Radio />} label="2 Tạm Được" />
          <FormControlLabel value="3" control={<Radio />} label="3 Được" />
          <FormControlLabel value="4" control={<Radio />} label="4 Tốt" />
          <FormControlLabel value="5" control={<Radio />} label="5 Rất Tốt" />
        </RadioGroup>

        <Typography fontWeight="bold" mb={1}>
          Nhận xét / Góp ý
        </Typography>

        <TextField
          fullWidth
          multiline
          rows={5}
          placeholder="Viết nhận xét hoặc góp ý của bạn..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />

        <Button variant="contained" sx={{ mt: 3 }} fullWidth>
          Gửi đánh giá
        </Button>
      </Card>
    </Box>
  );
}
