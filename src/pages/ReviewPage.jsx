import { useState } from 'react';
import qnuLogo from '../assets/logo.webp';

const API_BASE = 'https://qnu-stu-be.onrender.com/api';

export default function ReviewPage() {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('token') || '';
  const [reason, setReason] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const handleReject = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`${API_BASE}/requests/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, reason }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Có lỗi xảy ra');
        return;
      }
      setStatus(data.message);
    } catch {
      setError('Không kết nối được tới server backend.');
    }
  };

  return (
    <div className="page-wrapper">
      <div className="form-card" style={{ maxWidth: 500 }}>
        <header className="form-header">
          <img src={qnuLogo} alt="Logo Đại học Quy Nhơn" className="qnu-logo" />
          <div className="form-header-text">
            <h1>Từ chối yêu cầu Studio</h1>
            <p>Nhập lý do từ chối để gửi phản hồi cho người đăng ký</p>
          </div>
        </header>

        {status ? (
          <div className="success-banner">{status}</div>
        ) : (
          <form className="form-body" onSubmit={handleReject}>
            {error && <span className="error-text">{error}</span>}
            <div className="field-group">
              <label className="field-label">Lý do từ chối *</label>
              <textarea
                className="textarea-control"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="submit-btn" style={{ background: '#dc2626' }}>
              Xác nhận từ chối
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

