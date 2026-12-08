import { useState, useEffect } from 'react';
import qnuLogo from '../assets/logo.webp';

const API_BASE = 'https://qnu-stu-be.onrender.com/api';

export default function AdminPage() {
  const [token, setToken] = useState(() => localStorage.getItem('qnu_admin_token') || '');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [emails, setEmails] = useState([]);
  const [newEmail, setNewEmail] = useState('');
  const [newType, setNewType] = useState(1);
  const [loading, setLoading] = useState(false);

  const fetchEmails = async (jwt) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/admin/emails`, {
        headers: { Authorization: `Bearer ${jwt}` },
      });
      if (res.status === 401 || res.status === 403) {
        handleLogout();
        return;
      }
      const data = await res.json();
      setEmails(Array.isArray(data) ? data : []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchEmails(token);
    }
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.message || 'Đăng nhập thất bại');
        return;
      }
      localStorage.setItem('qnu_admin_token', data.token);
      setToken(data.token);
    } catch {
      setLoginError('Không kết nối được tới server backend (port 8080).');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('qnu_admin_token');
    setToken('');
    setEmails([]);
  };

  const handleAddEmail = async (e) => {
    e.preventDefault();
    if (!newEmail.trim()) return;
    const res = await fetch(`${API_BASE}/admin/emails`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ email: newEmail.trim(), type: Number(newType), active: true }),
    });
    if (res.ok) {
      setNewEmail('');
      fetchEmails(token);
    }
  };

  const handleUpdate = async (id, patch) => {
    await fetch(`${API_BASE}/admin/emails/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(patch),
    });
    fetchEmails(token);
  };

  const handleDelete = async (id) => {
    await fetch(`${API_BASE}/admin/emails/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchEmails(token);
  };

  if (!token) {
    return (
      <div className="page-wrapper">
        <div className="form-card" style={{ maxWidth: 420 }}>
          <header className="form-header">
            <img src={qnuLogo} alt="Logo Đại học Quy Nhơn" className="qnu-logo" />
            <div className="form-header-text">
              <h1>Đăng nhập Admin</h1>
              <p>Quản lý email duyệt lịch Studio</p>
            </div>
          </header>
          <form className="form-body" onSubmit={handleLogin}>
            {loginError && <span className="error-text">{loginError}</span>}
            <div className="field-group">
              <label className="field-label">Tên đăng nhập</label>
              <input
                type="text"
                className="input-control"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="field-group">
              <label className="field-label">Mật khẩu</label>
              <input
                type="password"
                className="input-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="submit-btn">
              Đăng nhập
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="form-card" style={{ maxWidth: 760 }}>
        <header className="form-header" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <img src={qnuLogo} alt="Logo Đại học Quy Nhơn" className="qnu-logo" />
            <div className="form-header-text">
              <h1>Quản lý Email thông báo</h1>
              <p>Loại 1: Duyệt yêu cầu • Loại 2: Nhận lịch đã duyệt</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            style={{
              padding: '0.45rem 0.85rem',
              border: '1px solid #d1d5db',
              background: '#fff',
              cursor: 'pointer',
            }}
          >
            Đăng xuất
          </button>
        </header>

        <form onSubmit={handleAddEmail} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
          <input
            type="email"
            className="input-control"
            style={{ flex: 1, minWidth: 220 }}
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            required
          />
          <select
            className="select-control"
            style={{ width: 150 }}
            value={newType}
            onChange={(e) => setNewType(Number(e.target.value))}
          >
            <option value={1}>Loại 1 (Duyệt)</option>
            <option value={2}>Loại 2 (Nhận tin)</option>
          </select>
          <button type="submit" className="submit-btn" style={{ width: 'auto', marginTop: 0 }}>
            Thêm Email
          </button>
        </form>

        {loading ? (
          <p>Đang tải...</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: '#f1f5f9', textAlign: 'left' }}>
                <th style={{ padding: '0.6rem', border: '1px solid #e2e8f0' }}>Email</th>
                <th style={{ padding: '0.6rem', border: '1px solid #e2e8f0' }}>Loại</th>
                <th style={{ padding: '0.6rem', border: '1px solid #e2e8f0' }}>Hoạt động</th>
                <th style={{ padding: '0.6rem', border: '1px solid #e2e8f0' }}>Xóa</th>
              </tr>
            </thead>
            <tbody>
              {emails.map((item) => (
                <tr key={item.id}>
                  <td style={{ padding: '0.6rem', border: '1px solid #e2e8f0' }}>{item.email}</td>
                  <td style={{ padding: '0.6rem', border: '1px solid #e2e8f0' }}>
                    <select
                      className="select-control"
                      value={item.type}
                      onChange={(e) => handleUpdate(item.id, { type: Number(e.target.value) })}
                    >
                      <option value={1}>Loại 1</option>
                      <option value={2}>Loại 2</option>
                    </select>
                  </td>
                  <td style={{ padding: '0.6rem', border: '1px solid #e2e8f0' }}>
                    <input
                      type="checkbox"
                      checked={item.active}
                      onChange={(e) => handleUpdate(item.id, { active: e.target.checked })}
                    />{' '}
                    {item.active ? 'Bật' : 'Tắt'}
                  </td>
                  <td style={{ padding: '0.6rem', border: '1px solid #e2e8f0' }}>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      style={{
                        color: '#dc2626',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
              {emails.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ padding: '1rem', textAlign: 'center', color: '#64748b' }}>
                    Chưa có email nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

