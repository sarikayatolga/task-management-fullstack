import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

export default function Register() {
  // Kullanıcının formda yazdıklarını tutacağımız yer (State)
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  
  // İşlem bitince başka sayfaya yönlendirmek için
  const navigate = useNavigate();

  // Form gönderildiğinde çalışacak fonksiyon
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault(); // Sayfanın yenilenmesini engeller

    try {
      // Backend'deki Kayıt Ol API'sine istek atıyoruz
      const response = await axios.post('http://localhost:8080/api/auth/register', {
        username: username,
        password: password
      });

      setMessage('Kayıt başarılı! Giriş sayfasına yönlendiriliyorsunuz...');
      
      // 2 saniye bekleyip Login sayfasına yönlendir
      setTimeout(() => {
        navigate('/login');
      }, 2000);

    } catch (error: any) {
      // Eğer backend "Bu kullanıcı adı alınmış" derse onu ekranda gösteriyoruz
      if (error.response && error.response.data) {
        setMessage(error.response.data);
      } else {
        setMessage('Kayıt olurken bir hata oluştu.');
      }
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto', textAlign: 'center', fontFamily: 'sans-serif' }}>
      <h2>Yeni Hesap Oluştur</h2>
      
      {/* Hata veya başarı mesajını burada gösteriyoruz */}
      {message && <p style={{ color: message.includes('başarılı') ? 'green' : 'red' }}>{message}</p>}

      <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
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
        <button type="submit" style={{ padding: '10px', fontSize: '16px', cursor: 'pointer', backgroundColor: '#007bff', color: 'white', border: 'none' }}>
          Kayıt Ol
        </button>
      </form>

      <p style={{ marginTop: '20px' }}>
        Zaten hesabın var mı? <Link to="/login">Giriş Yap</Link>
      </p>
    </div>
  );
}