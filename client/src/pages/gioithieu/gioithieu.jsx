import React from "react";
import './gioithieu.css';  // Đảm bảo import CSS
import Header from '../../components/Header/header';
import Footer from '../../components/Footer/footer';

export default function About() {
  return (
  <div>
    <Header />
      <section className="about-section">
      <div className="wrap">
        <div className="section-title">
          <h2 className="h2">Về chúng tôi</h2>
          <p className="sub">Khám phá sứ mệnh, lịch sử và đội ngũ của chúng tôi.</p>
        </div>

        <div className="about-content">
          <div className="about-card">
            <h3 className="about-title">Sứ mệnh của chúng tôi</h3>
            <p className="about-text">
              Trường Cao đẳng TDC cam kết mang đến một môi trường học tập chất lượng, giúp sinh viên phát triển toàn diện cả về kỹ năng nghề nghiệp lẫn kỹ năng sống.
            </p>
            <div className="badge-row">
              <span className="badge badge-primary">Đào tạo chất lượng</span>
              <span className="badge badge-success">Kỹ năng nghề nghiệp</span>
              <span className="badge badge-info">Cơ hội việc làm</span>
            </div>
          </div>

          <div className="about-card">
            <h3 className="about-title">Lịch sử hình thành</h3>
            <p className="about-text">
              Trường Cao đẳng TDC được thành lập vào năm 1998, trải qua hơn 20 năm phát triển và đã đào tạo hàng nghìn sinh viên, đóng góp tích cực vào sự phát triển của nền giáo dục.
            </p>
            <div className="badge-row">
              <span className="badge badge-warning">Hơn 20 năm kinh nghiệm</span>
              <span className="badge badge-secondary">Được công nhận quốc tế</span>
            </div>
          </div>
        </div>

        <div className="about-team">
          <h3 className="about-title">Đội ngũ giảng viên</h3>
          <div className="team-list">
            <div className="team-member">
              <div className="team-photo">
                <img src="https://via.placeholder.com/150" alt="Giảng viên 1" />
              </div>
              <div className="team-info">
                <h4 className="team-name">TS. Nguyễn Văn A</h4>
                <p className="team-role">Hiệu trưởng</p>
              </div>
            </div>
            <div className="team-member">
              <div className="team-photo">
                <img src="https://via.placeholder.com/150" alt="Giảng viên 2" />
              </div>
              <div className="team-info">
                <h4 className="team-name">TS. Trần Thị B</h4>
                <p className="team-role">Phó hiệu trưởng</p>
              </div>
            </div>
            <div className="team-member">
              <div className="team-photo">
                <img src="https://via.placeholder.com/150" alt="Giảng viên 3" />
              </div>
              <div className="team-info">
                <h4 className="team-name">ThS. Lê Minh C</h4>
                <p className="team-role">Giám đốc đào tạo</p>
              </div>
            </div>
          </div>
        </div>

        <div className="contact-section">
          <h3 className="about-title">Liên hệ với chúng tôi</h3>
          <div className="contact-info">
            <p><strong>Email:</strong> info@tdc.edu.vn</p>
            <p><strong>Điện thoại:</strong> 0901 234 567</p>
            <p><strong>Địa chỉ:</strong> 123 Đường ABC, TP. HCM</p>
          </div>
        </div>
      </div>
    </section>
    <Footer />
  </div>
  );
}
