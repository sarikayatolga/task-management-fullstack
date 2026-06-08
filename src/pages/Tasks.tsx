import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

interface Task {
  id: number;
  title: string;
  description: string;
  status: string;
  dueDate: string; // Backend'den gelen son tarih
}

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(''); // Yeni: Tarih state'i
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const response = await axios.get('http://localhost:8080/api/tasks', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks(response.data);
    } catch (error) {
      console.error('Görevler alınamadı', error);
      handleLogout();
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    try {
      await axios.post('http://localhost:8080/api/tasks', 
        { title, description, dueDate },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTitle('');
      setDescription('');
      setDueDate('');
      fetchTasks();
    } catch (error) {
      console.error('Görev eklenemedi', error);
    }
  };

  const handleDeleteTask = async (id: number) => {
    const token = localStorage.getItem('token');
    try {
      await axios.delete(`http://localhost:8080/api/tasks/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchTasks();
    } catch (error) {
      console.error('Görev silinemedi', error);
    }
  };

  const handleToggleStatus = async (id: number) => {
    const token = localStorage.getItem('token');
    try {
      await axios.put(`http://localhost:8080/api/tasks/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchTasks();
    } catch (error) {
      console.error('Görev güncellenemedi', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('role');
    navigate('/login');
  };

  // Yardımcı Fonksiyon: Kalan süreyi hesaplar ve anlaşılır metin döner
  const getRemainingTimeText = (dateStr: string) => {
    if (!dateStr) return 'Süre sınırı yok';
    const diff = new Date(dateStr).getTime() - new Date().getTime();
    if (diff <= 0) return ' Süresi Geçti!';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days} gün ${hours % 24} saat kaldı`;
    return `${hours} saat kaldı`;
  };

  // 1. SOL SÜTUN: Tamamlananlar (Sonda kalması için normal listeleme)
  const completedTasks = tasks.filter(t => t.status === 'TAMAMLANDI');

  // 2. SAĞ SÜTUN: Aktif Görevler (Süresi en az kalan EN ÜSTTE olacak şekilde sıralama)
  const pendingTasks = tasks
    .filter(t => t.status === 'YAPILACAK')
    .sort((a, b) => {
      if (!a.dueDate) return 1;  // Tarihi olmayanları en alta at
      if (!b.dueDate) return -1;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(); // Az kalan üste
    });

  return (
    <div style={{ maxWidth: '1200px', margin: '40px auto', fontFamily: 'sans-serif', padding: '0 20px' }}>
      
      {/* Üst Başlık Alanı */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h2>Zaman Odaklı Görev Panosu</h2>
        <button onClick={handleLogout} style={{ padding: '8px 15px', backgroundColor: '#dc3545', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '5px' }}>Çıkış Yap</button>
      </div>

      {/* 3 SÜTUNLU KANBAN ALANI */}
      <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
        
        {/* [1] SOL SÜTUN: TAMAMLANANLAR */}
        <div style={{ flex: 1, backgroundColor: '#f1f8e9', padding: '20px', borderRadius: '10px', border: '1px solid #c5e1a5', minHeight: '400px' }}>
          <h3 style={{ color: '#2e7d32', marginTop: 0, borderBottom: '2px solid #2e7d32', paddingBottom: '10px' }}>✅ Tamamlananlar</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {completedTasks.length === 0 ? (
              <p style={{ color: '#666' }}>Tamamlanan görev yok.</p>
            ) : (
              completedTasks.map(task => (
                <div key={task.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: 'white', border: '1px solid #ddd', borderRadius: '5px' }}>
                  <span style={{ textDecoration: 'line-through', color: '#888', fontSize: '14px', fontWeight: 'bold' }}>{task.title}</span>
                  <div>
                    <button onClick={() => handleToggleStatus(task.id)} style={{ marginRight: '5px', backgroundColor: 'transparent', border: 'none', color: '#007bff', cursor: 'pointer', fontSize: '12px' }}>Geri Al</button>
                    <button onClick={() => handleDeleteTask(task.id)} style={{ backgroundColor: 'transparent', border: 'none', color: '#dc3545', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>X</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* [2] ORTA SÜTUN: GÖREV EKLEME FORMU */}
        <div style={{ flex: 1, backgroundColor: '#f5f5f5', padding: '20px', borderRadius: '10px', border: '1px solid #e0e0e0' }}>
          <h3 style={{ color: '#333', marginTop: 0, borderBottom: '2px solid #333', paddingBottom: '10px' }}>➕ Yeni Görev</h3>
          <form onSubmit={handleAddTask} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <input 
              type="text" 
              placeholder="Görev Başlığı" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}
            />
            <input 
              type="text" 
              placeholder="Açıklama (İsteğe bağlı)" 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <label style={{ fontSize: '12px', color: '#555', fontWeight: 'bold' }}>Son Teslim Zamanı:</label>
              <input 
                type="datetime-local" 
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
                style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}
              />
            </div>
            <button type="submit" style={{ padding: '12px', backgroundColor: '#007bff', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '5px', fontWeight: 'bold', marginTop: '10px' }}>Görevi Panoya Gönder</button>
          </form>
        </div>

        {/* [3] SAĞ SÜTUN: AKTİF GÖREVLER (AKILLI SIRALAMA) */}
        <div style={{ flex: 1, backgroundColor: '#fff3e0', padding: '20px', borderRadius: '10px', border: '1px solid #ffcc80', minHeight: '400px' }}>
          <h3 style={{ color: '#e65100', marginTop: 0, borderBottom: '2px solid #e65100', paddingBottom: '10px' }}>📌 Aktif Görevler</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {pendingTasks.length === 0 ? (
              <p style={{ color: '#666' }}>Aktif görev bulunmuyor.</p>
            ) : (
              pendingTasks.map(task => {
                const isExpired = task.dueDate && new Date(task.dueDate).getTime() <= new Date().getTime();
                return (
                  <div key={task.id} style={{ padding: '15px', backgroundColor: 'white', border: '1px solid #ddd', borderRadius: '5px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <h4 style={{ margin: '0 0 5px 0' }}>{task.title}</h4>
                    {task.description && <p style={{ margin: '0 0 10px 0', color: '#666', fontSize: '13px' }}>{task.description}</p>}
                    
                    {/* Süre Kıstası Göstergesi */}
                    <div style={{ marginBottom: '12px', fontSize: '12px', color: isExpired ? '#d32f2f' : '#ef6c00', fontWeight: 'bold', backgroundColor: isExpired ? '#ffebee' : '#fff3e0', padding: '5px', borderRadius: '3px', display: 'inline-block' }}>
                      ⏱️ {getRemainingTimeText(task.dueDate)}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                      <button onClick={() => handleToggleStatus(task.id)} style={{ padding: '5px 10px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer', fontSize: '12px' }}>Tamamla</button>
                      <button onClick={() => handleDeleteTask(task.id)} style={{ padding: '5px 10px', backgroundColor: 'transparent', color: '#dc3545', border: '1px solid #dc3545', borderRadius: '3px', cursor: 'pointer', fontSize: '12px' }}>Sil</button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
}