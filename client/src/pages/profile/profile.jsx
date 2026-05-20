import React, { useEffect, useState } from "react";
import axios from "axios";
import { PROFILE_API } from "../../utils/helper";
import "./profile.css";
import Header from '../../components/Header/header';
import Footer from '../../components/Footer/footer';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token"); // Lấy token đã lưu sau login
        if (!token) {
          setError("Bạn chưa đăng nhập.");
          setLoading(false);
          return;
        }

        const res = await axios.get(PROFILE_API.GET_PROFILE, {
          headers: {
            Authorization: `Bearer ${token}` // Gửi token
          }
        });

        setProfile(res.data);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || "Không thể tải hồ sơ.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) return <div className="loading">Đang tải hồ sơ...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div>
      <Header />
      <div className="profile-container">
        {/* Avatar và tên */}
        <div className="profile-left">
          <img
            src={profile.avatar ? `data:image/png;base64,${profile.avatar}` : "https://via.placeholder.com/150"}
            alt="Avatar"
          />
          <h3>{profile.user_name}</h3>
          {profile.role && (
            <p>📚 {profile.role === 'student' ? "Sinh viên" : profile.role === 'teacher' ? "Giảng viên" : "Quản trị viên"}</p>
          )}
          <a href="#" className="edit-btn">Đổi mật khẩu</a>
          <a href="/lichhenlist" className="edit-btn">Lịch sử đặt lịch</a>
        </div>

        {/* Thông tin chi tiết */}
        <div className="profile-right">
          <div className="profile-section">
            <h4>Thông tin cá nhân</h4>
            <div className="info-row"><span>Họ và tên:</span><span>{profile.first_name} {profile.last_name}</span></div>
            <div className="info-row"><span>Giới tính:</span><span>{profile.sex === 1 ? "Nam" : profile.sex === 2 ? "Nữ" : "Khác"}</span></div>
            <div className="info-row"><span>Số điện thoại:</span><span>{profile.phone || "Chưa có"}</span></div>
          </div>

          <div className="profile-section">
            <h4>Liên hệ</h4>
            <div className="info-row"><span>Email:</span><span>{profile.email}</span></div>
            <div className="info-row">
              <span>Địa chỉ:</span>
              <span>
                {profile.address || "Chưa có"}, {profile.city || "Chưa có"}, {profile.state || "Chưa có"}, {profile.country || "Chưa có"}
              </span>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Profile;
