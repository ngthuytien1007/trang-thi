import React, { useState, useEffect } from 'react';
import { UserPlus, Save, CheckCircle2, RefreshCw, Search } from 'lucide-react';
import { CourseData, UserAccount } from '../types';
import { MOCK_ADMIN_USERS } from '../data/courses';
import {
  fetchAllUsersAdmin,
  registerStudentAccount,
  saveUserAdmin,
} from '../utils/api';

interface AdminStudentsPageProps {
  courses: CourseData[];
}

export const AdminStudentsPage: React.FC<AdminStudentsPageProps> = ({
  courses,
}) => {
  const [users, setUsers] = useState<UserAccount[]>(MOCK_ADMIN_USERS);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // Form tạo học viên mới
  const [newFullName, setNewFullName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('123456');
  const [newContact, setNewContact] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [newCourses, setNewCourses] = useState<string[]>([]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await fetchAllUsersAdmin();
      if (res.ok && res.users && res.users.length > 0) {
        setUsers(res.users);
      }
    } catch {
      // Giữ mock data nếu chưa nối Sheet
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = newUsername.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (!newFullName.trim() || !cleanUser || !newPassword.trim()) {
      alert('Vui lòng nhập đầy đủ Họ tên, Tên đăng nhập và Mật khẩu.');
      return;
    }

    const created: UserAccount = {
      username: cleanUser,
      password: newPassword.trim(),
      fullName: newFullName.trim(),
      role: 'student',
      contact: newContact.trim(),
      notes: newNotes.trim(),
      assignedCourses: newCourses,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setUsers((prev) => [created, ...prev]);
    setNewFullName('');
    setNewUsername('');
    setNewContact('');
    setNewNotes('');
    setNewCourses([]);
    setStatusMsg(`Đã tạo tài khoản học viên "${created.fullName}" (${created.username}).`);

    await registerStudentAccount({
      username: created.username,
      password: created.password || '123456',
      fullName: created.fullName,
      contact: created.contact || '',
      notes: created.notes || '',
      assignedCourses: created.assignedCourses,
      role: 'student',
    }).catch(() => {});
  };

  const toggleCourseForUser = (username: string, courseId: string) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.username !== username) return u;
        const exists = u.assignedCourses.includes(courseId);
        const nextCourses = exists
          ? u.assignedCourses.filter((id) => id !== courseId)
          : [...u.assignedCourses.filter((id) => id !== '*'), courseId];
        return { ...u, assignedCourses: nextCourses };
      })
    );
  };

  const updateUserField = (
    username: string,
    field: 'contact' | 'notes' | 'password',
    value: string
  ) => {
    setUsers((prev) =>
      prev.map((u) => (u.username === username ? { ...u, [field]: value } : u))
    );
  };

  const handleSaveRow = async (userObj: UserAccount) => {
    setStatusMsg(`Đang lưu cập nhật cho ${userObj.fullName}...`);
    try {
      const res = await saveUserAdmin(userObj);
      setStatusMsg(
        res.ok
          ? `Đã lưu quyền khóa học & ghi chú của "${userObj.fullName}" lên Google Sheets.`
          : `Đã lưu cục bộ (chưa đồng bộ được Sheet).`
      );
    } catch {
      setStatusMsg(`Đã lưu cục bộ cho "${userObj.fullName}".`);
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = search.toLowerCase();
    return (
      u.fullName.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q) ||
      (u.contact || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6E2DA] pb-4">
        <div>
          <h1 className="text-xl font-bold text-[#1C1B19]">
            Quản Lý & Đăng Ký Học Viên Mới
          </h1>
          <p className="text-xs text-[#6E6A63]">
            Tạo tài khoản cho học viên mới, kích hoạt khóa học đã đóng phí và lưu thông tin Zalo/WeChat để chăm sóc.
          </p>
        </div>

        <button
          type="button"
          onClick={loadUsers}
          disabled={loading}
          className="btn-tactile bg-white px-3 py-2 rounded-md text-xs font-medium flex items-center gap-1.5 self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} strokeWidth={1.5} />
          <span>Tải lại từ Sheet</span>
        </button>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-md bg-[#2A6F5E]/10 border border-[#2A6F5E]/30 text-[#2A6F5E] text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Form Tạo Học Viên Mới */}
      <form
        onSubmit={handleCreateStudent}
        className="bg-white border border-[#E6E2DA] rounded-lg p-5 space-y-4 text-xs"
      >
        <h2 className="text-sm font-bold text-[#1C1B19] flex items-center gap-1.5">
          <UserPlus className="w-4 h-4 text-[#B83B33]" strokeWidth={1.5} />
          <span>Đăng ký tài khoản học viên mới</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block font-medium text-[#6E6A63] mb-1">Họ và tên *</label>
            <input
              type="text"
              value={newFullName}
              onChange={(e) => setNewFullName(e.target.value)}
              placeholder="Nguyễn Văn B"
              className="w-full px-3 py-2 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md"
            />
          </div>
          <div>
            <label className="block font-medium text-[#6E6A63] mb-1">Tên đăng nhập *</label>
            <input
              type="text"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              placeholder="nguyenvanb"
              className="w-full px-3 py-2 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md"
            />
          </div>
          <div>
            <label className="block font-medium text-[#6E6A63] mb-1">Mật khẩu *</label>
            <input
              type="text"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md"
            />
          </div>
          <div>
            <label className="block font-medium text-[#6E6A63] mb-1">Zalo / WeChat / SĐT</label>
            <input
              type="text"
              value={newContact}
              onChange={(e) => setNewContact(e.target.value)}
              placeholder="Zalo: 0905..."
              className="w-full px-3 py-2 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-medium text-[#6E6A63] mb-1">
              Cấp quyền khóa học ngay (bỏ trống = chỉ học thử Bài 1)
            </label>
            <div className="flex flex-wrap gap-2 pt-1">
              {courses.map((c) => {
                const checked = newCourses.includes(c.courseId);
                return (
                  <label
                    key={c.courseId}
                    className={`px-2.5 py-1.5 rounded border cursor-pointer flex items-center gap-1.5 ${
                      checked
                        ? 'bg-[#B83B33]/10 border-[#B83B33] text-[#B83B33] font-medium'
                        : 'bg-[#F8F7F4] border-[#DCD7CD] text-[#1C1B19]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setNewCourses((prev) =>
                          prev.includes(c.courseId)
                            ? prev.filter((id) => id !== c.courseId)
                            : [...prev, c.courseId]
                        )
                      }
                    />
                    <span>{c.courseId}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block font-medium text-[#6E6A63] mb-1">
              Ghi chú hỗ trợ (Mục tiêu học, trình độ, gói đăng ký)
            </label>
            <input
              type="text"
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              placeholder="VD: Đã đóng Combo Tiếng Trung, cần luyện giao tiếp xưởng..."
              className="w-full px-3 py-2 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md"
            />
          </div>
        </div>

        <div>
          <button
            type="submit"
            className="btn-tactile bg-[#B83B33] text-white border-[#962D26] px-4 py-2 rounded-md font-semibold"
          >
            Tạo tài khoản học viên
          </button>
        </div>
      </form>

      {/* Danh sách & Cấp quyền học viên */}
      <div className="bg-white border border-[#E6E2DA] rounded-lg overflow-hidden space-y-3 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-[#1C1B19]">
            Danh sách tài khoản ({filteredUsers.length})
          </h2>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#6E6A63] absolute left-3 top-2.5" strokeWidth={1.5} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên, username, Zalo..."
              className="w-full pl-8 pr-3 py-1.5 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md text-xs"
            />
          </div>
        </div>

        <div className="divide-y divide-[#E6E2DA]">
          {filteredUsers.map((u) => (
            <div key={u.username} className="py-4 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-sm text-[#1C1B19]">{u.fullName}</span>
                  <span className="ml-2 text-[#6E6A63]">@{u.username}</span>
                  <span
                    className={`ml-2 px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                      u.role === 'admin'
                        ? 'bg-[#1C1B19] text-white'
                        : u.assignedCourses.length > 0
                        ? 'bg-[#2A6F5E]/15 text-[#2A6F5E]'
                        : 'bg-[#B83B33]/10 text-[#B83B33]'
                    }`}
                  >
                    {u.role === 'admin'
                      ? 'Giáo viên'
                      : u.assignedCourses.length > 0
                      ? 'Học viên chính thức'
                      : 'Tài khoản Học thử'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleSaveRow(u)}
                  className="btn-tactile bg-[#F8F7F4] px-3 py-1.5 rounded font-medium flex items-center gap-1 hover:border-[#B83B33]"
                >
                  <Save className="w-3.5 h-3.5 text-[#B83B33]" strokeWidth={1.5} />
                  <span>Lưu thay đổi</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={u.contact || ''}
                  onChange={(e) => updateUserField(u.username, 'contact', e.target.value)}
                  placeholder="SĐT / Zalo / WeChat"
                  className="px-3 py-1.5 bg-[#F8F7F4] border border-[#DCD7CD] rounded"
                />
                <input
                  type="text"
                  value={u.notes || ''}
                  onChange={(e) => updateUserField(u.username, 'notes', e.target.value)}
                  placeholder="Ghi chú hỗ trợ học viên..."
                  className="px-3 py-1.5 bg-[#F8F7F4] border border-[#DCD7CD] rounded"
                />
              </div>

              {u.role !== 'admin' && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-[#6E6A63] font-medium">Khóa được mở quyền:</span>
                  {courses.map((c) => {
                    const active =
                      u.assignedCourses.includes('*') ||
                      u.assignedCourses.includes(c.courseId);
                    return (
                      <button
                        key={c.courseId}
                        type="button"
                        onClick={() => toggleCourseForUser(u.username, c.courseId)}
                        className={`px-2.5 py-1 rounded border text-[11px] font-medium transition-colors ${
                          active
                            ? 'bg-[#2A6F5E] text-white border-[#2A6F5E]'
                            : 'bg-[#F8F7F4] text-[#6E6A63] border-[#DCD7CD]'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}
                        {c.courseId}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
