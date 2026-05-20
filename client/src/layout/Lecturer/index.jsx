import React from "react";
import { Box } from "@mui/material";
import Header from "./Header";
import Sidebar from "./sidebar";
import Footer from "./Footer";
import { Outlet } from "react-router-dom";

export default function LecturerLayout() {
    return (
        <Box sx={{ display: "flex", flexDirection: "column", width: "100%" }}>
            <Header />
            <Box
                sx={{
                    display: "flex",
                    flex: 1,
                    justifyContent: "center",
                }}
            >
                <Box
                    sx={{
                        display: "flex",
                        width: "100%",
                        maxWidth: "1200px",
                        minHeight: "250px",
                    }}
                >
                    <Sidebar />

                    <Box
                        component="main"
                        sx={{
                            flexGrow: 1,
                            p: 2,
                            backgroundColor: "#f5f8fa",
                        }}
                    >
                        <Outlet />
                    </Box>
                </Box>
            </Box>
            <Footer />
        </Box>
    );
}

