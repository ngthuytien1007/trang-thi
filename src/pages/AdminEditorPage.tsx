import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Save,
  CheckCircle2,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
import { CourseData, Lesson, QuizItem, VocabItem } from '../types';
import { deleteCourseFromSheet, saveCourseToSheet } from '../utils/api';

interface AdminEditorPageProps {
  courses: CourseData[];
  onCoursesUpdated: (nextCourses: CourseData[]) => void;
}

export const AdminEditorPage: React.FC<AdminEditorPageProps> = ({
  courses,
  onCoursesUpdated,
}) => {
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    courses[0]?.courseId || ''
  );
  const [selectedLessonIdx, setSelectedLessonIdx] = useState<number>(0);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ ok: boolean; msg: string } | null>(null);

  const activeCourse =
    courses.find((c) => c.courseId === selectedCourseId) || courses[0];
  const activeLesson =
    activeCourse?.lessons[selectedLessonIdx] || activeCourse?.lessons[0];

  const updateCourse = (patch: Partial<CourseData>) => {
    if (!activeCourse) return;
    const next = courses.map((c) =>
      c.courseId === activeCourse.courseId ? { ...c, ...patch } : c
    );
    onCoursesUpdated(next);
  };

  const updateLesson = (patch: Partial<Lesson>) => {
    if (!activeCourse || !activeLesson) return;
    const nextLessons = activeCourse.lessons.map((l, i) =>
      i === selectedLessonIdx ? { ...l, ...patch } : l
    );
    updateCourse({ lessons: nextLessons });
  };

  const handleAddNewCourse = () => {
    const newId = `course-${Date.now().toString().slice(-5)}`;
    const newCourse: CourseData = {
      courseId: newId,
      directionLabel: 'Tiếng Việt → 中文',
      levelTag: 'Khóa mới • Nháp',
      title: 'Khóa học mới (Đang soạn)',
      description: 'Mô tả ngắn gọn mục tiêu khóa học.',
      uiLang: 'vi',
      speechLang: 'zh-CN',
      hasHanziPractice: true,
      price: 690000,
      originalPrice: 990000,
      isHidden: true,
      lessons: [
        {
          id: 'bai-1',
          section: 'Phần 1: Mở đầu',
          title: 'Bài 1: Bài học đầu tiên',
          subtitle: 'Mô tả nội dung bài học.',
          duration: '10 phút',
          videoUrl: '',
          isFreePreview: true,
          vocab: [
            {
              target: '你好',
              phonetic: 'nǐ hǎo',
              meaning: 'Xin chào',
              enableWriting: true,
            },
          ],
          quizzes: [
            {
              type: 'reading',
              question: 'Nghĩa của từ 你好 là gì?',
              promptText: '你好',
              options: ['Xin chào', 'Tạm biệt'],
              answerIndex: 0,
              explanation: '你好 nghĩa là Xin chào.',
            },
          ],
        },
      ],
    };
    onCoursesUpdated([...courses, newCourse]);
    setSelectedCourseId(newId);
    setSelectedLessonIdx(0);
  };

  const handleDeleteCourse = async () => {
    if (!activeCourse) return;
    if (
      !window.confirm(
        `Xác nhận xóa vĩnh viễn khóa "${activeCourse.title}"? (Nên dùng nút Ẩn khóa nếu đã có học viên học).`
      )
    ) {
      return;
    }
    const remaining = courses.filter((c) => c.courseId !== activeCourse.courseId);
    onCoursesUpdated(remaining);
    setSelectedCourseId(remaining[0]?.courseId || '');
    setSelectedLessonIdx(0);
    await deleteCourseFromSheet(activeCourse.courseId).catch(() => {});
  };

  const handleAddLesson = () => {
    if (!activeCourse) return;
    const nextNum = activeCourse.lessons.length + 1;
    const newLesson: Lesson = {
      id: `bai-${Date.now().toString().slice(-4)}`,
      section: 'Phần mới',
      title: `Bài ${nextNum}: Tiêu đề bài giảng mới`,
      subtitle: 'Mô tả ngắn gọn bài học',
      duration: '10 phút',
      videoUrl: '',
      isFreePreview: false,
      vocab: [
        {
          target: '学习',
          phonetic: 'xuéxí',
          meaning: 'Học tập',
          enableWriting: activeCourse.hasHanziPractice,
        },
      ],
      quizzes: [],
    };
    const nextLessons = [...activeCourse.lessons, newLesson];
    updateCourse({ lessons: nextLessons });
    setSelectedLessonIdx(nextLessons.length - 1);
  };

  const handleDeleteLesson = (idx: number) => {
    if (!activeCourse || activeCourse.lessons.length <= 1) {
      alert('Khóa học cần giữ lại ít nhất 1 bài giảng.');
      return;
    }
    if (!window.confirm('Xác nhận xóa bài giảng này?')) return;
    const nextLessons = activeCourse.lessons.filter((_, i) => i !== idx);
    updateCourse({ lessons: nextLessons });
    setSelectedLessonIdx(Math.max(0, idx - 1));
  };

  const handleSaveToCloud = async () => {
    if (!activeCourse) return;
    setSaving(true);
    setToast(null);
    try {
      const res = await saveCourseToSheet(activeCourse);
      if (res.ok) {
        setToast({
          ok: true,
          msg: `Đã xuất bản khóa "${activeCourse.title}" lên Google Sheets thành công.`,
        });
      } else {
        setToast({
          ok: false,
          msg: res.error || 'Chưa lưu được lên Sheet, dữ liệu đã lưu tạm trên trình duyệt.',
        });
      }
    } catch {
      setToast({
        ok: false,
        msg: 'Không kết nối được máy chủ, dữ liệu đã lưu tạm trên trình duyệt.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (!activeCourse) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6E2DA] pb-4">
        <div>
          <h1 className="text-xl font-bold text-[#1C1B19]">
            Trình Soạn Thảo Khóa Học & Bài Giảng
          </h1>
          <p className="text-xs text-[#6E6A63]">
            Tạo mới, chỉnh sửa video, từ vựng, quiz và bật/tắt trạng thái hiển thị trực tiếp lên Google Sheets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAddNewCourse}
            className="btn-tactile bg-white px-3 py-2 rounded-md text-xs font-medium flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5 text-[#B83B33]" strokeWidth={1.5} />
            <span>Thêm khóa mới</span>
          </button>

          <button
            type="button"
            onClick={handleSaveToCloud}
            disabled={saving}
            className="btn-tactile bg-[#B83B33] text-white border-[#962D26] px-4 py-2 rounded-md text-xs font-semibold flex items-center gap-1.5 disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>{saving ? 'Đang lưu...' : 'Lưu & Xuất bản lên Sheet'}</span>
          </button>
        </div>
      </div>

      {toast && (
        <div
          className={`p-3 rounded-md text-xs flex items-center gap-2 border ${
            toast.ok
              ? 'bg-[#2A6F5E]/10 border-[#2A6F5E]/30 text-[#2A6F5E]'
              : 'bg-[#C93B3B]/10 border-[#C93B3B]/30 text-[#C93B33]'
          }`}
        >
          {toast.ok ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          )}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Chọn khóa học & Thông tin khóa */}
      <div className="bg-white border border-[#E6E2DA] rounded-lg p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6E2DA] pb-4">
          <div className="flex items-center gap-2 flex-1">
            <BookOpen className="w-4 h-4 text-[#B83B33] shrink-0" strokeWidth={1.5} />
            <select
              value={activeCourse.courseId}
              onChange={(e) => {
                setSelectedCourseId(e.target.value);
                setSelectedLessonIdx(0);
              }}
              className="w-full max-w-md px-3 py-2 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md text-xs font-semibold"
            >
              {courses.map((c) => (
                <option key={c.courseId} value={c.courseId}>
                  {c.isHidden ? '[ĐANG ẨN] ' : ''}
                  {c.title} ({c.courseId})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateCourse({ isHidden: !activeCourse.isHidden })}
              className={`btn-tactile px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 ${
                activeCourse.isHidden
                  ? 'bg-[#1C1B19] text-white border-[#1C1B19]'
                  : 'bg-[#F8F7F4] text-[#1C1B19]'
              }`}
            >
              {activeCourse.isHidden ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Đang ẩn khóa (Bấm để hiện)</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 text-[#2A6F5E]" strokeWidth={1.5} />
                  <span>Đang công khai</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDeleteCourse}
              className="btn-tactile bg-white text-[#C93B3B] px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1 hover:border-[#C93B3B]"
            >
              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Xóa khóa</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block font-medium text-[#6E6A63] mb-1">Tên khóa học</label>
            <input
              type="text"
              value={activeCourse.title}
              onChange={(e) => updateCourse({ title: e.target.value })}
              className="w-full px-3 py-2 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md"
            />
          </div>
          <div>
            <label className="block font-medium text-[#6E6A63] mb-1">
              Chiều học & Giao diện
            </label>
            <select
              value={activeCourse.uiLang}
              onChange={(e) => {
                const isZh = e.target.value === 'zh';
                updateCourse({
                  uiLang: isZh ? 'zh' : 'vi',
                  speechLang: isZh ? 'vi-VN' : 'zh-CN',
                  hasHanziPractice: !isZh,
                  directionLabel: isZh ? '中文 → Tiếng Việt' : 'Tiếng Việt → 中文',
                });
              }}
              className="w-full px-3 py-2 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md"
            >
              <option value="vi">Tiếng Việt → 中文 (Có tập viết chữ Hán)</option>
              <option value="zh">中文 → Tiếng Việt (Có luyện nghe chậm)</option>
            </select>
          </div>
          <div>
            <label className="block font-medium text-[#6E6A63] mb-1">Giá bán lẻ (VNĐ)</label>
            <input
              type="number"
              value={activeCourse.price || 690000}
              onChange={(e) => updateCourse({ price: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md"
            />
          </div>
        </div>
      </div>

      {/* Chia 2 cột: Danh sách bài bên trái | Nội dung chi tiết bài bên phải */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 bg-white border border-[#E6E2DA] rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E6E2DA] bg-[#F8F7F4] flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider">
              Danh sách bài ({activeCourse.lessons.length})
            </span>
            <button
              type="button"
              onClick={handleAddLesson}
              className="btn-tactile bg-white px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5 text-[#B83B33]" strokeWidth={1.5} />
              <span>Thêm bài</span>
            </button>
          </div>

          <div className="divide-y divide-[#E6E2DA]">
            {activeCourse.lessons.map((l, idx) => (
              <div
                key={l.id}
                onClick={() => setSelectedLessonIdx(idx)}
                className={`p-3.5 cursor-pointer flex items-center justify-between gap-2 ${
                  idx === selectedLessonIdx
                    ? 'bg-[#B83B33]/[0.07] border-l-[3px] border-l-[#B83B33]'
                    : 'hover:bg-[#F8F7F4]'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#1C1B19] truncate">
                    {l.isHidden ? '[ẨN] ' : ''}
                    {l.title}
                  </p>
                  <p className="text-[11px] text-[#6E6A63]">
                    {l.isFreePreview ? 'Học thử miễn phí' : 'Khóa trả phí'} • {l.vocab.length} từ •{' '}
                    {l.quizzes.length} quiz
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteLesson(idx);
                  }}
                  className="p-1 text-[#6E6A63] hover:text-[#C93B3B]"
                  title="Xóa bài"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Form biên tập bài học đang chọn */}
        {activeLesson && (
          <div className="lg:col-span-8 bg-white border border-[#E6E2DA] rounded-lg p-5 space-y-5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E2DA] pb-3">
              <span className="font-bold text-sm text-[#1C1B19]">
                Biên tập: {activeLesson.title}
              </span>

              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 cursor-pointer bg-[#F8F7F4] border border-[#DCD7CD] px-2.5 py-1.5 rounded">
                  <input
                    type="checkbox"
                    checked={Boolean(activeLesson.isFreePreview)}
                    onChange={(e) => updateLesson({ isFreePreview: e.target.checked })}
                  />
                  <span>Cho phép học thử miễn phí</span>
                </label>

                <button
                  type="button"
                  onClick={() => updateLesson({ isHidden: !activeLesson.isHidden })}
                  className="btn-tactile bg-[#F8F7F4] px-2.5 py-1.5 rounded flex items-center gap-1"
                >
                  {activeLesson.isHidden ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5 text-[#C93B3B]" strokeWidth={1.5} />
                      <span>Đang ẩn bài</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5 text-[#2A6F5E]" strokeWidth={1.5} />
                      <span>Đang hiện bài</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-[#6E6A63] mb-1">Tên chương (Section)</label>
                <input
                  type="text"
                  value={activeLesson.section || ''}
                  onChange={(e) => updateLesson({ section: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md"
                />
              </div>
              <div>
                <label className="block font-medium text-[#6E6A63] mb-1">Tiêu đề bài giảng</label>
                <input
                  type="text"
                  value={activeLesson.title}
                  onChange={(e) => updateLesson({ title: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-[#6E6A63] mb-1">
                Link Video (YouTube, Google Drive hoặc .mp4)
              </label>
              <input
                type="text"
                value={activeLesson.videoUrl || ''}
                onChange={(e) => updateLesson({ videoUrl: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=... hoặc https://.../video.mp4"
                className="w-full px-3 py-2 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md"
              />
            </div>

            <div>
              <label className="block font-medium text-[#6E6A63] mb-1">
                Ghi chú tóm tắt / Ngữ pháp trọng tâm
              </label>
              <textarea
                rows={2}
                value={activeLesson.summaryNotes || ''}
                onChange={(e) => updateLesson({ summaryNotes: e.target.value })}
                className="w-full px-3 py-2 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md"
              />
            </div>

            {/* Quản lý Từ vựng */}
            <div className="space-y-2.5 pt-2 border-t border-[#E6E2DA]">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#1C1B19]">
                  Danh sách Từ vựng ({activeLesson.vocab.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const nextVocab: VocabItem[] = [
                      ...activeLesson.vocab,
                      {
                        target: '',
                        phonetic: '',
                        meaning: '',
                        enableWriting: activeCourse.hasHanziPractice,
                      },
                    ];
                    updateLesson({ vocab: nextVocab });
                  }}
                  className="btn-tactile bg-[#F8F7F4] px-2.5 py-1 rounded flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5 text-[#B83B33]" strokeWidth={1.5} />
                  <span>Thêm từ</span>
                </button>
              </div>

              {activeLesson.vocab.map((v, vIdx) => (
                <div
                  key={vIdx}
                  className="p-3 bg-[#F8F7F4] border border-[#E6E2DA] rounded-md grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                >
                  <input
                    type="text"
                    placeholder="Từ vựng"
                    value={v.target}
                    onChange={(e) => {
                      const next = [...activeLesson.vocab];
                      next[vIdx] = { ...v, target: e.target.value };
                      updateLesson({ vocab: next });
                    }}
                    className="sm:col-span-3 px-2.5 py-1.5 bg-white border border-[#DCD7CD] rounded"
                  />
                  <input
                    type="text"
                    placeholder="Phiên âm / Thanh điệu"
                    value={v.phonetic}
                    onChange={(e) => {
                      const next = [...activeLesson.vocab];
                      next[vIdx] = { ...v, phonetic: e.target.value };
                      updateLesson({ vocab: next });
                    }}
                    className="sm:col-span-4 px-2.5 py-1.5 bg-white border border-[#DCD7CD] rounded"
                  />
                  <input
                    type="text"
                    placeholder="Nghĩa"
                    value={v.meaning}
                    onChange={(e) => {
                      const next = [...activeLesson.vocab];
                      next[vIdx] = { ...v, meaning: e.target.value };
                      updateLesson({ vocab: next });
                    }}
                    className="sm:col-span-4 px-2.5 py-1.5 bg-white border border-[#DCD7CD] rounded"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = activeLesson.vocab.filter((_, i) => i !== vIdx);
                      updateLesson({ vocab: next });
                    }}
                    className="sm:col-span-1 text-[#C93B3B] flex justify-center"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              ))}
            </div>

            {/* Quản lý Câu hỏi Quiz */}
            <div className="space-y-2.5 pt-2 border-t border-[#E6E2DA]">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#1C1B19]">
                  Câu hỏi Kiểm tra ({activeLesson.quizzes.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const nextQuiz: QuizItem[] = [
                      ...activeLesson.quizzes,
                      {
                        type: 'reading',
                        question: 'Câu hỏi mới',
                        options: ['Đáp án A', 'Đáp án B', 'Đáp án C'],
                        answerIndex: 0,
                        explanation: '',
                      },
                    ];
                    updateLesson({ quizzes: nextQuiz });
                  }}
                  className="btn-tactile bg-[#F8F7F4] px-2.5 py-1 rounded flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5 text-[#B83B33]" strokeWidth={1.5} />
                  <span>Thêm câu hỏi</span>
                </button>
              </div>

              {activeLesson.quizzes.map((q, qIdx) => (
                <div
                  key={qIdx}
                  className="p-3.5 bg-[#F8F7F4] border border-[#E6E2DA] rounded-md space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={q.question}
                      onChange={(e) => {
                        const next = [...activeLesson.quizzes];
                        next[qIdx] = { ...q, question: e.target.value };
                        updateLesson({ quizzes: next });
                      }}
                      className="flex-1 px-2.5 py-1.5 bg-white border border-[#DCD7CD] rounded font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = activeLesson.quizzes.filter((_, i) => i !== qIdx);
                        updateLesson({ quizzes: next });
                      }}
                      className="text-[#C93B3B] p-1"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Các đáp án cách nhau bằng dấu |"
                      value={q.options.join(' | ')}
                      onChange={(e) => {
                        const opts = e.target.value.split('|').map((s) => s.trim());
                        const next = [...activeLesson.quizzes];
                        next[qIdx] = { ...q, options: opts };
                        updateLesson({ quizzes: next });
                      }}
                      className="px-2.5 py-1.5 bg-white border border-[#DCD7CD] rounded"
                    />
                    <div className="flex items-center gap-2">
                      <span className="text-[#6E6A63] shrink-0">Đáp án đúng (0,1,2...):</span>
                      <input
                        type="number"
                        min={0}
                        max={Math.max(0, q.options.length - 1)}
                        value={q.answerIndex}
                        onChange={(e) => {
                          const next = [...activeLesson.quizzes];
                          next[qIdx] = { ...q, answerIndex: Number(e.target.value) };
                          updateLesson({ quizzes: next });
                        }}
                        className="w-16 px-2 py-1.5 bg-white border border-[#DCD7CD] rounded"
                      />
                    </div>
                  </div>

                  <input
                    type="text"
                    placeholder="Giải thích đáp án (hiện sau khi học viên chọn)"
                    value={q.explanation || ''}
                    onChange={(e) => {
                      const next = [...activeLesson.quizzes];
                      next[qIdx] = { ...q, explanation: e.target.value };
                      updateLesson({ quizzes: next });
                    }}
                    className="w-full px-2.5 py-1.5 bg-white border border-[#DCD7CD] rounded"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
