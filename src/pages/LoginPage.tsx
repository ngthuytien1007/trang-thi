import React, { useState } from 'react';
import { BookOpen, LogIn, UserPlus, AlertCircle, Sparkles } from 'lucide-react';
import { UserAccount } from '../types';
import { loginWithAccount, registerStudentAccount } from '../utils/api';

interface LoginPageProps {
  labels: Record<string, string>;
  onLoginSuccess: (user: UserAccount) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  labels,
  onLoginSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [contact, setContact] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = username.trim().toLowerCase();
    const cleanPass = password.trim();
    if (!cleanUser || !cleanPass) {
      setError('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.');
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
      setError(res.error || 'Sai tên đăng nhập hoặc mật khẩu.');
    } catch {
      setError('Không thể kết nối máy chủ xác thực.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    const cleanPass = password.trim();
    const cleanName = fullName.trim();
    const cleanContact = contact.trim();

    if (!cleanName || !cleanUser || !cleanPass || !cleanContact) {
      setError('Vui lòng điền đầy đủ Họ tên, Tên đăng nhập, Mật khẩu và Zalo/WeChat.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await registerStudentAccount({
        username: cleanUser,
        password: cleanPass,
        fullName: cleanName,
        contact: cleanContact,
        notes: 'Tự đăng ký học thử qua web',
        assignedCourses: [],
        role: 'student',
      });
      if (res.ok && res.user) {
        onLoginSuccess(res.user);
        return;
      }
      setError(res.error || 'Không thể tạo tài khoản, tên đăng nhập có thể đã tồn tại.');
    } catch {
      setError('Không thể kết nối máy chủ đăng ký.');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestPreview = () => {
    onLoginSuccess({
      username: 'khach_hocthu',
      fullName: 'Khách Học Thử',
      role: 'guest',
      assignedCourses: [],
    });
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#1C1B19] flex flex-col justify-center px-4 py-10">
      <div className="w-full max-w-md mx-auto space-y-5">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-6 h-6 text-[#B83B33]" strokeWidth={1.5} />
          <span className="font-bold text-lg tracking-tight">
            {labels.appTitle}
          </span>
        </div>

        <div className="bg-white border border-[#E6E2DA] rounded-lg p-6 sm:p-7 space-y-5">
          <div className="space-y-1">
            <h1 className="text-xl font-bold text-[#1C1B19]">
              {labels.loginTitle}
            </h1>
            <p className="text-xs text-[#6E6A63] leading-relaxed">
              {labels.loginSubtitle}
            </p>
          </div>

          {/* Tab chuyển Đăng nhập / Tự đăng ký */}
          <div className="grid grid-cols-2 gap-1.5 bg-[#F8F7F4] p-1 rounded-md border border-[#E6E2DA]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 rounded text-xs font-semibold transition-colors ${
                mode === 'login'
                  ? 'bg-[#B83B33] text-white'
                  : 'text-[#6E6A63] hover:text-[#1C1B19]'
              }`}
            >
              {labels.tabLogin}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 rounded text-xs font-semibold transition-colors ${
                mode === 'register'
                  ? 'bg-[#B83B33] text-white'
                  : 'text-[#6E6A63] hover:text-[#1C1B19]'
              }`}
            >
              {labels.tabRegister}
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#1C1B19] mb-1">
                  {labels.usernameLabel}
                </label>
                <input
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={labels.usernamePlaceholder}
                  className="w-full px-3.5 py-2.5 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md text-sm focus:outline-none focus:border-[#B83B33]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1B19] mb-1">
                  {labels.passwordLabel}
                </label>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={labels.passwordPlaceholder}
                  className="w-full px-3.5 py-2.5 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md text-sm focus:outline-none focus:border-[#B83B33]"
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
                <span>{loading ? 'Đang xác thực...' : labels.loginBtn}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#1C1B19] mb-1">
                  {labels.fullNameLabel}
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={labels.fullNamePlaceholder}
                  className="w-full px-3.5 py-2 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md text-sm focus:outline-none focus:border-[#B83B33]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1B19] mb-1">
                  {labels.contactLabel}
                </label>
                <input
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder={labels.contactPlaceholder}
                  className="w-full px-3.5 py-2 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md text-sm focus:outline-none focus:border-[#B83B33]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#1C1B19] mb-1">
                    Tên đăng nhập
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="minhanh95"
                    className="w-full px-3 py-2 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md text-sm focus:outline-none focus:border-[#B83B33]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1C1B19] mb-1">
                    Mật khẩu
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full px-3 py-2 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md text-sm focus:outline-none focus:border-[#B83B33]"
                  />
                </div>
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
                <UserPlus className="w-4 h-4" strokeWidth={1.5} />
                <span>{loading ? 'Đang tạo tài khoản...' : labels.registerBtn}</span>
              </button>
            </form>
          )}

          {/* Nút học thử nhanh không cần đăng ký */}
          <div className="pt-3 border-t border-[#E6E2DA]">
            <button
              type="button"
              onClick={handleGuestPreview}
              className="btn-tactile w-full bg-[#F8F7F4] text-[#1C1B19] py-2.5 px-4 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 hover:border-[#B83B33]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#B83B33]" strokeWidth={1.5} />
              <span>{labels.guestPreviewBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
