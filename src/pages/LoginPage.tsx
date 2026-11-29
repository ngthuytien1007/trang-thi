import React, { useState } from 'react';
import { BookOpen, LogIn, AlertCircle } from 'lucide-react';
import { UserAccount } from '../types';
import { loginWithAccount } from '../utils/api';

interface LoginPageProps {
  labels: Record<string, string>;
  onLoginSuccess: (user: UserAccount) => void;
}

// Tài khoản dự phòng cục bộ nếu chưa kết nối tab Users trên Google Sheets
const LOCAL_FALLBACK_USERS: Record<string, { password: string; user: UserAccount }> = {
  admin: {
    password: 'admin123',
    user: {
      username: 'admin',
      fullName: 'Giáo viên / Admin',
      role: 'admin',
      assignedCourses: ['*'],
    },
  },
  hocvien1: {
    password: '123456',
    user: {
      username: 'hocvien1',
      fullName: 'Học viên 1',
      role: 'student',
      assignedCourses: ['*'],
    },
  },
};

export const LoginPage: React.FC<LoginPageProps> = ({
  labels,
  onLoginSuccess,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = username.trim().toLowerCase();
    const cleanPass = password.trim();

    if (!cleanUser || !cleanPass) {
      setError('Vui lòng nhập đầy đủ tài khoản và mật khẩu.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await loginWithAccount(cleanUser, cleanPass);
      if (res.ok && res.user) {
        onLoginSuccess(res.user);
        return;
      }

      // Kiểm tra tài khoản dự phòng nếu chưa cấu hình Google Sheets
      const fallback = LOCAL_FALLBACK_USERS[cleanUser];
      if (fallback && fallback.password === cleanPass) {
        onLoginSuccess(fallback.user);
        return;
      }

      setError(res.error || 'Sai tên đăng nhập hoặc mật khẩu.');
    } catch {
      const fallback = LOCAL_FALLBACK_USERS[cleanUser];
      if (fallback && fallback.password === cleanPass) {
        onLoginSuccess(fallback.user);
        return;
      }
      setError('Không thể kết nối máy chủ xác thực.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#1C1B19] flex flex-col justify-center px-4 py-12">
      <div className="w-full max-w-md mx-auto space-y-6">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-6 h-6 text-[#B83B33]" strokeWidth={1.5} />
          <span className="font-bold text-lg tracking-tight">
            {labels.appTitle}
          </span>
        </div>

        <div className="bg-white border border-[#E6E2DA] rounded-lg p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-xl font-bold text-[#1C1B19]">
              {labels.loginTitle}
            </h1>
            <p className="text-xs text-[#6E6A63] leading-relaxed">
              {labels.loginSubtitle}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#1C1B19] mb-1.5">
                {labels.usernameLabel}
              </label>
              <input
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={labels.usernamePlaceholder}
                className="w-full px-3.5 py-2.5 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md text-sm text-[#1C1B19] focus:outline-none focus:border-[#B83B33]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1C1B19] mb-1.5">
                {labels.passwordLabel}
              </label>
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={labels.passwordPlaceholder}
                className="w-full px-3.5 py-2.5 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md text-sm text-[#1C1B19] focus:outline-none focus:border-[#B83B33]"
              />
            </div>

            {error && (
              <div className="p-3 rounded-md bg-[#C93B3B]/10 border border-[#C93B3B]/30 text-[#C93B3B] text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-tactile w-full bg-[#B83B33] text-white border-[#962D26] py-2.5 px-4 rounded-md text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <LogIn className="w-4 h-4" strokeWidth={1.5} />
              <span>{loading ? labels.loggingInBtn : labels.loginBtn}</span>
            </button>
          </form>

          <div className="pt-3 border-t border-[#E6E2DA] text-[11px] text-[#6E6A63] leading-relaxed">
            {labels.demoAccountsHint}
          </div>
        </div>
      </div>
    </div>
  );
};
