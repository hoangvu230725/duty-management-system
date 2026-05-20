import React from "react";
import { Box, List, ListItemButton, ListItemIcon, ListItemText } from "@mui/material";
import { Link } from "react-router-dom";

// Import icon từ react-icons/md
import { MdCalendarMonth, MdHistory, MdApproval, MdLockClock, MdBarChart, MdTaskAlt } from "react-icons/md";

const menuItems = [
  { text: "Quản lý lịch trực", link: "/lichtruc", icon: <MdCalendarMonth size={20} /> },
  { text: "Duyệt lịch", link: "/lichtruc/duyet-lich", icon: <MdApproval size={20} /> },
  { text: "Hoàn thành buổi trực", link: "/lichtruc/hoan-thanh", icon: <MdTaskAlt size={20} /> },
  { text: "Lịch sử lịch trực", link: "/lichtruc/lich-su", icon: <MdHistory size={20} /> },
  { text: "Báo cáo - thống kê", link: "/lichtruc/bao-cao-thong-ke", icon: <MdBarChart size={20} /> },
  { text: "Cấu hình khung giờ", link: "/lichtruc/khung-gio", icon: <MdLockClock size={20} /> },

];

export default function Sidebar() {
  return (
    <Box
      sx={{
        width: 250,
        backgroundColor: "#edf2f5",
        borderRight: "2px solid #1a73e8",
        borderRadius: "8px",
        boxShadow: "2px 0 5px rgba(0,0,0,0.05)",
        height: "100%",
        p: 2,
        boxSizing: "border-box",
      }}
    >
      <List>
        {menuItems.map(({ text, link, icon }) => (
          <ListItemButton
            key={text}
            sx={{
              mb: 1,
              borderRadius: "6px",
              '&:hover': {
                backgroundColor: '#e3f2fd',
              }
            }}
            component={Link}
            to={link}
          >
            <ListItemIcon sx={{ minWidth: '36px', color: '#1a73e8' }}>
              {icon}
            </ListItemIcon>
            <ListItemText
              primary={text}
              primaryTypographyProps={{
                fontSize: 14,
                color: "#00649D",
                fontWeight: 500,
              }}
            />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );
}
