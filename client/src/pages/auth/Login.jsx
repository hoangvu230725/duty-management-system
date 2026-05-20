import { useState } from 'react';
import axios from 'axios';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  // localStorage.removeItem('token');
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:8000/api/login', {
        email,
        password
      });
      setMessage(res.data.message);
      localStorage.setItem('token', res.data.access_token);
      // console.log(res.data);
      localStorage.setItem('user_id', res.data.user.id);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Đã xảy ra lỗi');
    }
  };

  return (
    <div className="login-container">
      <h2>Đăng nhập</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Mật khẩu"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit">Đăng nhập</button>
      </form>
      <h1>hoangvu23705@gmail.com</h1>
      <h2>123</h2>
      {message && <p>{message}</p>}
    </div>
  );
}
