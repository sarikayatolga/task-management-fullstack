import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Tasks from './pages/Tasks'; // YENİ EKLENDİ

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        {/* GÖREVLER SAYFASI YOLU EKLENDİ */}
        <Route path="/tasks" element={<Tasks />} /> 
      </Routes>
    </BrowserRouter>
  );
}

export default App;