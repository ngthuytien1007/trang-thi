import React, { useState, useEffect } from 'react';
import { RefreshCw, AlertTriangle, CheckCircle2, Copy } from 'lucide-react';
import { CourseData, ScoreReportRow, UserAccount } from '../types';
import { MOCK_ADMIN_USERS, MOCK_SCORE_REPORTS } from '../data/courses';
import { fetchAllUsersAdmin, fetchScoreReportsAdmin } from '../utils/api';

interface AdminReportsPageProps {
  courses: CourseData[];
}

export const AdminReportsPage: React.FC<AdminReportsPageProps> = ({
  courses,
}) => {
  const [reports, setReports] = useState<ScoreReportRow[]>(MOCK_SCORE_REPORTS);
  const [users, setUsers] = useState<UserAccount[]>(MOCK_ADMIN_USERS);
  const [filterCourse, setFilterCourse] = useState('all');
  const [onlyWithMistakes, setOnlyWithMistakes] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copiedUser, setCopiedUser] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [repRes, usrRes] = await Promise.all([
        fetchScoreReportsAdmin(),
        fetchAllUsersAdmin(),
      ]);
      if (repRes.ok && repRes.reports && repRes.reports.length > 0) {
        setReports(repRes.reports);
      }
      if (usrRes.ok && usrRes.users && usrRes.users.length > 0) {
        setUsers(usrRes.users);
      }
    } catch {
      // Giữ mock data nếu chưa nối Sheet
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getUserContact = (username: string) => {
    const found = users.find((u) => u.username === username);
    return found?.contact || '';
  };

  const getCourseTitle = (courseId: string) => {
    return courses.find((c) => c.courseId === courseId)?.title || courseId;
  };

  const filteredReports = reports.filter((r) => {
    if (filterCourse !== 'all' && r.courseId !== filterCourse) return false;
    if (onlyWithMistakes && r.wrongDetails.includes('không có câu sai')) return false;
    return true;
  });

  const handleCopyReminder = (row: ScoreReportRow) => {
    const text = `Chào ${row.studentName}, thầy xem kết quả bài "${row.lessonId}" (${row.score}) thấy em đang nhầm ở: ${row.wrongDetails}. Em ôn lại phần này nhé!`;
    navigator.clipboard?.writeText(text);
    setCopiedUser(row.timestamp + row.username);
    setTimeout(() => setCopiedUser(''), 2500);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6E2DA] pb-4">
        <div>
          <h1 className="text-xl font-bold text-[#1C1B19]">
            Theo Dõi Điểm Số & Phân Tích Lỗi Sai Học Viên
          </h1>
          <p className="text-xs text-[#6E6A63]">
            Xem chi tiết từng câu học viên chọn nhầm và copy nhanh lời nhắc gửi qua Zalo / WeChat.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="btn-tactile bg-white px-3 py-2 rounded-md text-xs font-medium flex items-center gap-1.5 self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} strokeWidth={1.5} />
          <span>Cập nhật dữ liệu mới</span>
        </button>
      </div>

      {/* Bộ lọc */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E6E2DA] p-4 rounded-lg text-xs">
        <div className="flex items-center gap-2">
          <span className="text-[#6E6A63] font-medium">Lọc theo khóa:</span>
          <select
            value={filterCourse}
            onChange={(e) => setFilterCourse(e.target.value)}
            className="px-3 py-1.5 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md"
          >
            <option value="all">Tất cả khóa học</option>
            {courses.map((c) => (
              <option key={c.courseId} value={c.courseId}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-[#1C1B19]">
          <input
            type="checkbox"
            checked={onlyWithMistakes}
            onChange={(e) => setOnlyWithMistakes(e.target.checked)}
          />
          <span>Chỉ hiện bài có câu làm sai cần nhắc nhở</span>
        </label>
      </div>

      {/* Bảng chi tiết lỗi sai */}
      <div className="space-y-3">
        {filteredReports.map((row, idx) => {
          const hasMistake = !row.wrongDetails.includes('không có câu sai');
          const contact = getUserContact(row.username);
          const rowKey = row.timestamp + row.username;

          return (
            <div
              key={idx}
              className="bg-white border border-[#E6E2DA] rounded-lg p-5 space-y-3 text-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-[#1C1B19]">
                      {row.studentName}
                    </span>
                    <span className="text-[#6E6A63]">(@{row.username})</span>
                    {contact && (
                      <span className="bg-[#F8F7F4] border border-[#DCD7CD] px-2 py-0.5 rounded text-[11px] font-medium text-[#1C1B19]">
                        {contact}
                      </span>
                    )}
                  </div>
                  <p className="text-[#6E6A63]">
                    Khóa: <strong className="text-[#1C1B19]">{getCourseTitle(row.courseId)}</strong> • Bài:{' '}
                    <strong>{row.lessonId}</strong> • Lúc: {row.timestamp}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded font-bold ${
                      hasMistake
                        ? 'bg-[#C93B3B]/10 text-[#C93B3B]'
                        : 'bg-[#2A6F5E]/10 text-[#2A6F5E]'
                    }`}
                  >
                    Điểm: {row.score}
                  </span>

                  {hasMistake && (
                    <button
                      type="button"
                      onClick={() => handleCopyReminder(row)}
                      className="btn-tactile bg-[#F8F7F4] px-2.5 py-1 rounded font-medium flex items-center gap-1 hover:border-[#B83B33]"
                    >
                      <Copy className="w-3.5 h-3.5 text-[#B83B33]" strokeWidth={1.5} />
                      <span>
                        {copiedUser === rowKey ? 'Đã copy lời nhắc!' : 'Copy lời nhắc'}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              <div
                className={`p-3 rounded-md border flex items-start gap-2 leading-relaxed ${
                  hasMistake
                    ? 'bg-[#C93B3B]/[0.05] border-[#C93B3B]/25 text-[#1C1B19]'
                    : 'bg-[#2A6F5E]/[0.05] border-[#2A6F5E]/25 text-[#2A6F5E]'
                }`}
              >
                {hasMistake ? (
                  <AlertTriangle className="w-4 h-4 text-[#C93B3B] shrink-0 mt-0.5" strokeWidth={1.5} />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-[#2A6F5E] shrink-0 mt-0.5" strokeWidth={1.5} />
                )}
                <div>
                  <strong className="block mb-0.5">
                    {hasMistake ? 'Chi tiết lỗi sai giáo viên cần lưu ý:' : 'Đánh giá:'}
                  </strong>
                  <span>{row.wrongDetails}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
