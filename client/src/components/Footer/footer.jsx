import React from "react";
import "./footer.css";
import { FaFacebookF, FaYoutube, FaPhoneAlt } from "react-icons/fa";
import { SiZalo } from "react-icons/si";
import logoFooter from "../../assets/images/logo/logo_footer.png";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-left">
          <img
            src={logoFooter}
            alt="TDC Logo"
            className="footer-logo"
          />
          <div className="footer-text">
            <p className="footer-slogan">
              <strong>Sứ mệnh:</strong> Đào tạo nguồn nhân lực có đạo đức và năng
              lực, yêu nghề, sáng tạo, thích ứng với môi trường lao động trong
              nước và quốc tế, có ý thức học tập suốt đời.
            </p>
            <p className="footer-slogan">
              <strong>Tầm nhìn:</strong> Là trường Cao đẳng chất lượng cao có
              nhiều ngành nghề đạt chuẩn khu vực và quốc tế.
            </p>
          </div>
        </div>

        <div className="footer-info">
          <div className="footer-col">
            <h3>Thông Tin Trường</h3>
            <p>
              <strong>Địa chỉ:</strong> 53 Võ Văn Ngân, Phường Thủ Đức, Thành phố Hồ Chí Minh
            </p>
            <p>
              <strong>Điện thoại:</strong> 028.38966825 - 028.38970023
            </p>
            <p>
              <strong>Fax:</strong> 02838962474
            </p>
            <p>
              <strong>Website:</strong> www.tdc.edu.vn
            </p>
            <p>
              <strong>Email:</strong> tdc@mail.tdc.edu.vn - tdc@tdc.edu.vn
            </p>

            <h4>Kết Nối Trường</h4>
            <div className="social-icons">
              <a href="#"><FaFacebookF /></a>
              <a href="#"><FaYoutube /></a>
              <a href="#"><SiZalo /></a>
            </div>
          </div>

          <div className="footer-col">
            <h3>Hotline Liên Hệ</h3>
            <ul className="hotline-list">
              <li>
                <FaPhoneAlt /> Phòng Tổ chức - Hành chính:{" "}
                <strong>02838966825</strong>
              </li>
              <li>
                <FaPhoneAlt /> Phòng Tuyển sinh - Đào tạo:{" "}
                <strong>02838970023</strong>
              </li>
              <li>
                <FaPhoneAlt /> Phòng Thanh tra Giáo dục - CTSV:{" "}
                <strong>02822158640</strong>
              </li>
              <li>
                <FaPhoneAlt /> Phòng Kế hoạch - Tài chính:{" "}
                <strong>02862820044</strong>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2025 TRƯỜNG CAO ĐẲNG CÔNG NGHỆ THỦ ĐỨC</p>
        <div className="footer-stats">
          <span>Đang truy cập: 6</span> |{" "}
          <span>Tổng lượt truy cập: 1906</span>
        </div>
      </div>
    </footer>
  );
}
