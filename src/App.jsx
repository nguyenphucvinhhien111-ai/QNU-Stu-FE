import { useState, useRef } from 'react';
import {
  Calendar,
  Upload,
  FileText,
  X,
  RefreshCw,
  Send,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import qnuLogo from './assets/logo.webp';
import AdminPage from './pages/AdminPage.jsx';
import ReviewPage from './pages/ReviewPage.jsx';

const DEPARTMENTS = [
  'Khoa Công nghệ thông tin',
  'Khoa Giáo dục thể chất',
  'Khoa Giáo dục Tiểu học và Mầm non',
  'Khoa Khoa học Tự nhiên',
  'Khoa Khoa học Xã hội và Nhân văn',
  'Khoa Kinh tế và Kế toán',
  'Khoa Kỹ thuật và Công nghệ',
  'Khoa Lý luận chính trị - Luật và Quản lý nhà nước',
  'Khoa Ngoại ngữ',
  'Khoa Sư phạm',
  'Khoa Tài chính - Ngân hàng và Quản trị kinh doanh',
  'Khoa Toán và Thống kê',
];

const TIME_SLOTS = [
  '8:00 - 9:00',
  '9:00 - 10:00',
  '10:00 - 11:00',
  '14:00 - 15:00',
  '15:00 - 16:00',
];

function generateCaptcha(length = 6) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function isAllowedWeekday(dateString) {
  if (!dateString) return false;
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const dayOfWeek = date.getDay(); // 0=CN, 1=T2, 2=T3, 3=T4, 4=T5, 5=T6, 6=T7
  return dayOfWeek === 2 || dayOfWeek === 3 || dayOfWeek === 4;
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function App() {
  const path = window.location.pathname;
  if (path === '/admin') return <AdminPage />;
  if (path === '/review') return <ReviewPage />;

  return <GuestForm />;
}

function GuestForm() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    department: '',
    startDate: '',
    session: '',
    description: '',
    captchaInput: '',
  });

  const [attachments, setAttachments] = useState([]);
  const [captchaCode, setCaptchaCode] = useState(() => generateCaptcha());
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);
  const fileInputRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if ((name === 'startDate') && value && !isAllowedWeekday(value)) {
      setErrors((prev) => ({ ...prev, [name]: 'Vui lòng chỉ chọn Thứ 3, Thứ 4 hoặc Thứ 5.' }));
      return;
    }
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const invalid = files.filter((f) => {
      const ext = f.name.split('.').pop()?.toLowerCase();
      return ext !== 'pptx' && ext !== 'docx';
    });

    if (invalid.length > 0) {
      if (fileInputRef.current) fileInputRef.current.value = '';
      setErrors((prev) => ({
        ...prev,
        attachment: 'Chỉ cho phép tải lên tệp định dạng .pptx hoặc .docx.',
      }));
      return;
    }

    setAttachments((prev) => {
      const existingKeys = new Set(prev.map((f) => `${f.name}-${f.size}`));
      const uniqueNew = files.filter((f) => !existingKeys.has(`${f.name}-${f.size}`));
      return [...prev, ...uniqueNew];
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (errors.attachment) {
      setErrors((prev) => ({ ...prev, attachment: '' }));
    }
  };

  const handleRemoveFile = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRefreshCaptcha = () => {
    setCaptchaCode(generateCaptcha());
    setFormData((prev) => ({ ...prev, captchaInput: '' }));
    if (errors.captchaInput) {
      setErrors((prev) => ({ ...prev, captchaInput: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Vui lòng nhập họ và tên.';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Vui lòng nhập email.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Email không đúng định dạng.';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Vui lòng nhập số điện thoại.';
    } else if (!/^(0|\+84)[0-9]{8,10}$/.test(formData.phone.replace(/\s+/g, ''))) {
      newErrors.phone = 'Số điện thoại không hợp lệ.';
    }

    if (!formData.department) {
      newErrors.department = 'Vui lòng chọn Khoa - Phòng ban.';
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Vui lòng chọn ngày đăng ký.';
    } else if (!isAllowedWeekday(formData.startDate)) {
      newErrors.startDate = 'Vui lòng chỉ chọn Thứ 3, Thứ 4 hoặc Thứ 5.';
    }

    if (!formData.session) {
      newErrors.session = 'Vui lòng chọn khung giờ.';
    }

    if (attachments.length === 0) {
      newErrors.attachment = 'Vui lòng tải lên ít nhất 1 tệp (.pptx hoặc .docx).';
    }

    if (!formData.captchaInput.trim()) {
      newErrors.captchaInput = 'Vui lòng nhập mã chống spam.';
    } else if (formData.captchaInput.trim().toUpperCase() !== captchaCode) {
      newErrors.captchaInput = 'Mã chống spam không chính xác.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || submittedData) return;
    if (!validate()) return;

    setIsSubmitting(true);
    const body = new FormData();
    body.append('fullName', formData.fullName);
    body.append('email', formData.email);
    body.append('phone', formData.phone);
    body.append('department', formData.department);
    body.append('startDate', formData.startDate);
    body.append('session', formData.session);
    body.append('description', formData.description);
    attachments.forEach((file) => {
      body.append('attachments', file);
    });

    try {
      const res = await fetch('https://qnu-stu-be.onrender.com/api/requests/submit', {
        method: 'POST',
        body,
      });
      if (!res.ok) throw new Error('Submit failed');

      const payload = {
        ...formData,
        sessionLabel: formData.session,
        attachmentName: attachments.map((f) => f.name).join(', '),
        submittedAt: new Date().toLocaleString('vi-VN'),
      };
      setSubmittedData(payload);
    } catch {
      setErrors((prev) => ({
        ...prev,
        submit: 'Không thể gửi đăng ký. Vui lòng thử lại.',
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      department: '',
      startDate: '',
      session: '',
      description: '',
      captchaInput: '',
    });
    setAttachments([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setCaptchaCode(generateCaptcha());
    setErrors({});
    setSubmittedData(null);
  };

  return (
    <div className="page-wrapper">
      <div className="form-card">
        <header className="form-header">
          <img src={qnuLogo} alt="Logo Đại học Quy Nhơn" className="qnu-logo" />
          <div className="form-header-text">
            <h1>ĐĂNG KÝ THỰC HIỆN BÀI GIẢNG (VIDEO) TẠI QNU STUDIO</h1>
            <p>Trường Đại học Quy Nhơn</p>
          </div>
        </header>

        <form className="form-body" onSubmit={handleSubmit} noValidate>
          {submittedData && (
            <div className="success-banner" role="alert">
              <div className="success-title">
                <CheckCircle2 size={20} />
                <span>Gửi đăng ký thành công!</span>
              </div>
              <p>
                Cảm ơn <strong>{submittedData.fullName}</strong> ({submittedData.department}). Lịch
                đăng ký ngày <strong>{submittedData.startDate}</strong> ({submittedData.sessionLabel}) đã được ghi
                nhận.
              </p>
              <button type="button" className="reset-btn" onClick={handleReset}>
                Tạo đăng ký mới
              </button>
            </div>
          )}

          {/* Họ và tên */}
          <div className="field-group">
            <label htmlFor="fullName" className="field-label">
              Họ và tên <span className="required-mark">*</span>
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              className={`input-control ${errors.fullName ? 'has-error' : ''}`}
              value={formData.fullName}
              onChange={handleChange}
            />
            {errors.fullName && <span className="error-text">{errors.fullName}</span>}
          </div>

          {/* Email & Số điện thoại */}
          <div className="grid-2">
            <div className="field-group">
              <label htmlFor="email" className="field-label">
                Email <span className="required-mark">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                className={`input-control ${errors.email ? 'has-error' : ''}`}
                value={formData.email}
                onChange={handleChange}
              />
              {errors.email && <span className="error-text">{errors.email}</span>}
            </div>

            <div className="field-group">
              <label htmlFor="phone" className="field-label">
                Số điện thoại <span className="required-mark">*</span>
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                className={`input-control ${errors.phone ? 'has-error' : ''}`}
                value={formData.phone}
                onChange={handleChange}
              />
              {errors.phone && <span className="error-text">{errors.phone}</span>}
            </div>
          </div>

          {/* Khoa - Phòng ban */}
          <div className="field-group">
            <label htmlFor="department" className="field-label">
              Khoa - Phòng ban <span className="required-mark">*</span>
            </label>
            <select
              id="department"
              name="department"
              className={`select-control ${errors.department ? 'has-error' : ''}`}
              value={formData.department}
              onChange={handleChange}
            >
              <option value="">-- Chọn Khoa - Phòng ban --</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            {errors.department && <span className="error-text">{errors.department}</span>}
          </div>

          {/* Ngày đăng ký */}
          <div className="field-group">
            <label htmlFor="startDate" className="field-label">
              <Calendar size={15} />
              Ngày đăng ký <span className="required-mark">*</span>
            </label>
            <input
              id="startDate"
              name="startDate"
              type="date"
              className={`input-control ${errors.startDate ? 'has-error' : ''}`}
              value={formData.startDate}
              onChange={handleChange}
            />
            {errors.startDate && <span className="error-text">{errors.startDate}</span>}
          </div>

          {/* Khung giờ (chỉ hiện khi đã chọn ngày hợp lệ) */}
          {formData.startDate && isAllowedWeekday(formData.startDate) && (
            <div className="field-group">
              <span className="field-label">
                Chọn khung giờ <span className="required-mark">*</span>
              </span>
              <div className="session-options">
                {TIME_SLOTS.map((slot) => (
                  <label
                    key={slot}
                    className={`session-pill ${formData.session === slot ? 'active' : ''}`}
                  >
                    <input
                      type="radio"
                      name="session"
                      value={slot}
                      checked={formData.session === slot}
                      onChange={handleChange}
                    />
                    <span>{slot}</span>
                  </label>
                ))}
              </div>
              {errors.session && <span className="error-text">{errors.session}</span>}
            </div>
          )}

          {/* Mô tả */}
          <div className="field-group">
            <label htmlFor="description" className="field-label">
              Mô tả
            </label>
            <textarea
              id="description"
              name="description"
              className="textarea-control"
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          {/* Attachment */}
          <div className="field-group">
            <label className="field-label">
              Tệp đính kèm (Attachment) <span className="required-mark">*</span>
            </label>
            <div
              className="upload-box"
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileChange}
                accept=".pptx,.docx"
              />
              <Upload className="upload-icon" size={22} />
              <div className="upload-text">Nhấn để chọn tệp tải lên</div>
              <div className="upload-subtext">
                Slide bài giảng (bắt buộc) — Chỉ hỗ trợ định dạng .pptx, .docx (có thể chọn nhiều tệp)
              </div>
            </div>
            {errors.attachment && <span className="error-text">{errors.attachment}</span>}

            {attachments.map((file, idx) => (
              <div key={`${file.name}-${file.size}`} className="file-preview">
                <div className="file-info">
                  <FileText size={18} color="#2563eb" />
                  <span className="file-name">{file.name}</span>
                  <span className="file-size">({formatFileSize(file.size)})</span>
                </div>
                <button
                  type="button"
                  className="remove-file-btn"
                  onClick={() => handleRemoveFile(idx)}
                  title="Xóa tệp"
                >
                  <X size={18} />
                </button>
              </div>
            ))}
          </div>

          {/* Mã chống spam */}
          <div className="field-group">
            <label htmlFor="captchaInput" className="field-label">
              <ShieldCheck size={16} />
              Mã chống spam <span className="required-mark">*</span>
            </label>
            <div className="captcha-row">
              <div className="captcha-box" aria-label="Mã xác nhận">
                {captchaCode}
              </div>
              <button
                type="button"
                className="refresh-btn"
                onClick={handleRefreshCaptcha}
                title="Đổi mã khác"
              >
                <RefreshCw size={18} />
              </button>
              <input
                id="captchaInput"
                name="captchaInput"
                type="text"
                className={`input-control captcha-input ${errors.captchaInput ? 'has-error' : ''}`}
                value={formData.captchaInput}
                onChange={handleChange}
                autoComplete="off"
              />
            </div>
            {errors.captchaInput && <span className="error-text">{errors.captchaInput}</span>}
          </div>

          {errors.submit && <span className="error-text">{errors.submit}</span>}

          {/* Nút gửi */}
          <button
            type="submit"
            className="submit-btn"
            disabled={isSubmitting || !!submittedData}
            style={{
              opacity: isSubmitting || submittedData ? 0.6 : 1,
              cursor: isSubmitting || submittedData ? 'not-allowed' : 'pointer',
            }}
          >
            <Send size={18} />
            <span>{isSubmitting ? 'Đang gửi...' : submittedData ? 'Đã gửi' : 'Gửi đăng ký'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

