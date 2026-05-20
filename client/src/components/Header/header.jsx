import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom"; // import Link để điều hướng
import "./header.css";
import { FaSearch } from "react-icons/fa";
import logo from "../../assets/images/logo/logo_tdc.png";
import axios from "axios";

export default function Header() {
  const [thongbao, setThongbao] = useState("");

  useEffect(() => {
    axios
      .get("http://localhost:8000/api/thongbao/latest") // URL API của bạn
      .then((res) => {
        if (res.data && res.data.noidung) {
          setThongbao(res.data.noidung);
        }
      })
      .catch((err) => console.log(err));
  }, []);

  return (
    <header className="header">
      {/* Thông báo chạy */}
      {thongbao && (
        <div className="notification-bar">
          <div className="notification-text">{thongbao}</div>
        </div>
      )}

      {/* Top Bar */}
      <div className="top-bar">
        <div className="top-left">
          <div className="admissions">TUYỂN SINH 2025</div>
          <Link to="/contact" className="contact-link">
            LIÊN HỆ
          </Link>
        </div>

        <div className="top-right">
          <div className="lang">
            <img src="https://flagcdn.com/w20/vn.png" alt="VN" />
            <span>Tiếng Việt</span>
          </div>
          <div className="lang">
            <img src="https://flagcdn.com/w20/gb.png" alt="EN" />
            <span>Tiếng Anh</span>
          </div>
          <div className="lang">
            <img src="https://flagcdn.com/w20/kr.png" alt="KR" />
            <span>Tiếng Hàn</span>
          </div>
          <FaSearch className="icon-search" />
        </div>
      </div>

      {/* Main Navigation */}
      <div className="nav-bar">
        <div className="logo-section">
          <Link to="/">
            <img src={logo} alt="Logo TDC" className="logo-img" />
          </Link>
          <div className="school-info">
            <p className="school-title">
              ỦY BAN NHÂN DÂN TP. HỒ CHÍ MINH
              <br />
              <span>TRƯỜNG CAO ĐẲNG CÔNG NGHỆ THỦ ĐỨC</span>
            </p>
            <p className="school-motto">ĐẠO ĐỨC - TRI THỨC - KỸ NĂNG</p>
          </div>
        </div>

        <nav className="nav-menu">
          <ul>
            <li>
              <Link to="/user/trangchu">TRANG CHỦ</Link>
            </li>
             <li>
              <Link to="/gioithieu">GIỚI THIỆU</Link>
            </li>
            <li>
              <Link to="/user/gopy">GÓP Ý</Link>
            </li>
             <li>
              <Link to="/client_FAQ">FAQ</Link>
            </li>
             <li>
              <Link to="/profile"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-person-circle" viewBox="0 0 16 16">
  <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0"/>
  <path fill-rule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1"/>
</svg></Link>
            </li>
<li>
              <Link to="/thongbao"> <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-bell" viewBox="0 0 16 16">
  <path d="M8 16a2 2 0 0 0 2-2H6a2 2 0 0 0 2 2M8 1.918l-.797.161A4 4 0 0 0 4 6c0 .628-.134 2.197-.459 3.742-.16.767-.376 1.566-.663 2.258h10.244c-.287-.692-.502-1.49-.663-2.258C12.134 8.197 12 6.628 12 6a4 4 0 0 0-3.203-3.92zM14.22 12c.223.447.481.801.78 1H1c.299-.199.557-.553.78-1C2.68 10.2 3 6.88 3 6c0-2.42 1.72-4.44 4.005-4.901a1 1 0 1 1 1.99 0A5 5 0 0 1 13 6c0 .88.32 4.2 1.22 6"/>
</svg></Link>
            </li>
           
          </ul>
        </nav>
      </div>
    </header>
  );
}
