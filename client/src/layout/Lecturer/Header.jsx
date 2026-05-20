import React from "react";
import { Box, Typography, AppBar, Toolbar, Stack } from "@mui/material";
import banner from "assets/images/users/TDC.jpg";

export default function Header() {
    return (
        <Box sx={{ width: "100%", backgroundColor: "#005fa3" }}>
            {/* Banner trường */}
            <Box
                component="img"
                src={banner}
                alt="TDC Banner"
                sx={{
                    width: "100%",
                    height: "140px",
                    display: "block",
                    objectFit: "cover",
                    overflowClipMargin: "content-box",
                    overflow: "clip",
                }}
            />

            {/* Thanh menu dưới banner */}
            <AppBar
                position="static"
                elevation={0}
                sx={{
                    backgroundColor: "#005fa3",
                    borderTop: "2px solid #1a73e8",
                    height: "60px",
                }}
            >
                <Toolbar sx={{ justifyContent: "center" }}>
                    <Stack direction="row" spacing={4}>
                        {["Trang chủ", "Thông báo", "Lịch trực", "Liên hệ"].map((item) => (
                            <Typography
                                key={item}
                                sx={{
                                    color: "white",
                                    cursor: "pointer",
                                    fontWeight: 500,
                                    "&:hover": { textDecoration: "underline" },
                                }}
                            >
                                {item}
                            </Typography>
                        ))}
                    </Stack>
                </Toolbar>
            </AppBar>
        </Box>
    );
}
