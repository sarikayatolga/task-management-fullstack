import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // Backend'deki Giriş Yap API'sine istek atıyoruz
      const response = await axios.post('http://localhost:8080/api/auth/login', {
        username: username,
        password: password
      });

      // GÜVENLİK ADIMI: Backend'den gelen JWT Token'ı tarayıcının hafızasına kaydediyoruz
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('username', response.data.username);
      localStorage.setItem('role', response.data.role);

      setMessage('Giriş başarılı! Görevlerinize yönlendiriliyorsunuz...');
      
      // 1.5 saniye bekleyip görevler sayfasına (birazdan yapacağız) yönlendir
      setTimeout(() => {
        navigate('/tasks');
      }, 1500);

    } catch (error: any) {
      setMessage('Giriş başarısız. Kullanıcı adı veya şifre hatalı.');
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto', textAlign: 'center', fontFamily: 'sans-serif' }}>
      <h2>Sisteme Giriş Yap</h2>
      
      {message && <p style={{ color: message.includes('başarılı') ? 'green' : 'red' }}>{message}</p>}

      <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <input 
          type="text" 
          placeholder="Kullanıcı Adı" 
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          style={{ padding: '10px', fontSize: '16px' }}
        />
        <input 
          type="password" 
          placeholder="Şifre" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ padding: '10px', fontSize: '16px' }}
        />
        <button type="submit" style={{ padding: '10px', fontSize: '16px', cursor: 'pointer', backgroundColor: '#28a745', color: 'white', border: 'none' }}>
          Giriş Yap
        </button>
      </form>

      <p style={{ marginTop: '20px' }}>
        Henüz hesabın yok mu? <Link to="/register">Kayıt Ol</Link>
      </p>
    </div>
  );
}