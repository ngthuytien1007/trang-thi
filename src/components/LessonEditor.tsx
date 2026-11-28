import React, { useState, useRef } from 'react';
import {
  Plus,
  Trash2,
  Download,
  Upload,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  BookOpen,
  MessageSquare,
  HelpCircle,
  Save,
} from 'lucide-react';
import {
  CourseData,
  CourseId,
  Lesson,
  VocabItem,
  DialogueItem,
  QuizItem,
} from '../types';
import { saveCourseToSheet } from '../utils/sheetSync';

interface LessonEditorProps {
  courses: Record<CourseId, CourseData>;
  initialCourseId: CourseId;
  onUpdateCourse: (courseId: CourseId, updated: CourseData) => void;
  onResetDefaults: (courseId: CourseId) => void;
  onClose: () => void;
}

const VALID_CLASS_CODE = 'LOP5NGUOI';

export const LessonEditor: React.FC<LessonEditorProps> = ({
  courses,
  initialCourseId,
  onUpdateCourse,
  onResetDefaults,
  onClose,
}) => {
  const [selectedCourseId, setSelectedCourseId] = useState<CourseId>(initialCourseId);
  const currentCourse = courses[selectedCourseId];
  const [selectedLessonIdx, setSelectedLessonIdx] = useState<number>(0);
  const [sectionTab, setSectionTab] = useState<'vocab' | 'dialogues' | 'quizzes'>('vocab');
  const [secretCode, setSecretCode] = useState<string>(
    () => localStorage.getItem('mvp_class_code') || VALID_CLASS_CODE
  );
  const [savingSheet, setSavingSheet] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const lessons = currentCourse.lessons;
  const safeLessonIdx = Math.min(selectedLessonIdx, Math.max(0, lessons.length - 1));
  const activeLesson: Lesson | undefined = lessons[safeLessonIdx];

  const notify = (text: string, type: 'ok' | 'err' = 'ok') => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 3500);
  };

  const handlePublishToSheet = async () => {
    const cleanCode = secretCode.trim().toUpperCase();
    if (!cleanCode) {
      notify('Nhập mã lớp xác thực trước khi xuất bản lên Google Sheets.', 'err');
      return;
    }
    localStorage.setItem('mvp_class_code', cleanCode);
    setSavingSheet(true);

    const res = await saveCourseToSheet({
      secretCode: cleanCode,
      courseId: selectedCourseId,
      courseData: currentCourse,
    });

    setSavingSheet(false);
    if (res.ok) {
      notify(`Đã đồng bộ ${selectedCourseId} lên Google Sheets. Học viên mở web sẽ thấy ngay.`);
    } else {
      notify(res.error || 'Lỗi đồng bộ Google Sheets. Kiểm tra lại Apps Script URL.', 'err');
    }
  };

  const updateLessonAt = (idx: number, updatedLesson: Lesson) => {
    const nextLessons = lessons.map((l, i) => (i === idx ? updatedLesson : l));
    onUpdateCourse(selectedCourseId, {
      ...currentCourse,
      lessons: nextLessons,
    });
  };

  const handleAddLesson = () => {
    const nextNum = lessons.length + 1;
    const isZhForVi = selectedCourseId === 'zh-for-vi';
    const newLesson: Lesson = {
      id: `bai-${nextNum}`,
      title: isZhForVi
        ? `Bài ${nextNum}: Chủ đề mới`
        : `第${nextNum}课：新课程主题`,
      subtitle: isZhForVi
        ? 'Mô tả ngắn nội dung bài học'
        : '输入本课学习重点说明',
      vocab: [
        {
          target: isZhForVi ? '你好' : 'Xin chào',
          phonetic: isZhForVi ? 'nǐ hǎo' : '平声 + 玄声',
          meaning: isZhForVi ? 'Xin chào' : '你好',
          example: '',
          examplePhonetic: '',
          exampleMeaning: '',
          enableWriting: isZhForVi,
        },
      ],
      dialogues: isZhForVi
        ? []
        : [
            {
              speaker: 'A',
              text: 'Xin chào!',
              phonetic: '问候',
              translation: '你好！',
            },
          ],
      quizzes: [
        {
          type: 'listening',
          question: isZhForVi
            ? 'Nghe phát âm và chọn nghĩa đúng:'
            : '听录音，选择正确的中文意思：',
          speechText: isZhForVi ? '你好' : 'Xin chào',
          options: ['Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D'],
          answerIndex: 0,
        },
      ],
    };

    const nextLessons = [...lessons, newLesson];
    onUpdateCourse(selectedCourseId, {
      ...currentCourse,
      lessons: nextLessons,
    });
    setSelectedLessonIdx(nextLessons.length - 1);
    notify('Đã thêm bài học mới (nhớ bấm Xuất bản lên Sheet)');
  };

  const handleDeleteLesson = (idx: number) => {
    if (lessons.length <= 1) {
      notify('Cần giữ lại ít nhất 1 bài học trong khóa.', 'err');
      return;
    }
    const nextLessons = lessons.filter((_, i) => i !== idx);
    onUpdateCourse(selectedCourseId, {
      ...currentCourse,
      lessons: nextLessons,
    });
    setSelectedLessonIdx(Math.max(0, idx - 1));
    notify('Đã xóa bài học');
  };

  // --- CRUD Từ vựng ---
  const handleAddVocab = () => {
    if (!activeLesson) return;
    const isZhForVi = selectedCourseId === 'zh-for-vi';
    const newItem: VocabItem = {
      target: '',
      phonetic: '',
      meaning: '',
      example: '',
      examplePhonetic: '',
      exampleMeaning: '',
      audioUrl: '',
      enableWriting: isZhForVi,
    };
    updateLessonAt(safeLessonIdx, {
      ...activeLesson,
      vocab: [...activeLesson.vocab, newItem],
    });
  };

  const handleUpdateVocab = (vIdx: number, patch: Partial<VocabItem>) => {
    if (!activeLesson) return;
    const nextVocab = activeLesson.vocab.map((item, i) =>
      i === vIdx ? { ...item, ...patch } : item
    );
    updateLessonAt(safeLessonIdx, { ...activeLesson, vocab: nextVocab });
  };

  const handleRemoveVocab = (vIdx: number) => {
    if (!activeLesson) return;
    const nextVocab = activeLesson.vocab.filter((_, i) => i !== vIdx);
    updateLessonAt(safeLessonIdx, { ...activeLesson, vocab: nextVocab });
  };

  // --- CRUD Hội thoại ---
  const handleAddDialogue = () => {
    if (!activeLesson) return;
    const list = activeLesson.dialogues || [];
    const newItem: DialogueItem = {
      speaker: list.length % 2 === 0 ? 'A' : 'B',
      text: '',
      phonetic: '',
      translation: '',
      audioUrl: '',
    };
    updateLessonAt(safeLessonIdx, {
      ...activeLesson,
      dialogues: [...list, newItem],
    });
  };

  const handleUpdateDialogue = (dIdx: number, patch: Partial<DialogueItem>) => {
    if (!activeLesson) return;
    const list = activeLesson.dialogues || [];
    const nextDialogues = list.map((item, i) =>
      i === dIdx ? { ...item, ...patch } : item
    );
    updateLessonAt(safeLessonIdx, { ...activeLesson, dialogues: nextDialogues });
  };

  const handleRemoveDialogue = (dIdx: number) => {
    if (!activeLesson) return;
    const list = activeLesson.dialogues || [];
    const nextDialogues = list.filter((_, i) => i !== dIdx);
    updateLessonAt(safeLessonIdx, { ...activeLesson, dialogues: nextDialogues });
  };

  // --- CRUD Quiz ---
  const handleAddQuiz = () => {
    if (!activeLesson) return;
    const newQuiz: QuizItem = {
      type: 'listening',
      question: '',
      speechText: '',
      promptText: '',
      audioClip: '',
      options: ['', '', '', ''],
      answerIndex: 0,
    };
    updateLessonAt(safeLessonIdx, {
      ...activeLesson,
      quizzes: [...activeLesson.quizzes, newQuiz],
    });
  };

  const handleUpdateQuiz = (qIdx: number, patch: Partial<QuizItem>) => {
    if (!activeLesson) return;
    const nextQuizzes = activeLesson.quizzes.map((item, i) =>
      i === qIdx ? { ...item, ...patch } : item
    );
    updateLessonAt(safeLessonIdx, { ...activeLesson, quizzes: nextQuizzes });
  };

  const handleUpdateQuizOption = (qIdx: number, optIdx: number, value: string) => {
    if (!activeLesson) return;
    const quiz = activeLesson.quizzes[qIdx];
    const nextOpts = quiz.options.map((opt, i) => (i === optIdx ? value : opt));
    handleUpdateQuiz(qIdx, { options: nextOpts });
  };

  const handleRemoveQuiz = (qIdx: number) => {
    if (!activeLesson) return;
    const nextQuizzes = activeLesson.quizzes.filter((_, i) => i !== qIdx);
    updateLessonAt(safeLessonIdx, { ...activeLesson, quizzes: nextQuizzes });
  };

  // --- Xuất / Nhập JSON dự phòng ---
  const handleExportJson = () => {
    const fileName = `${selectedCourseId}.json`;
    const blob = new Blob([JSON.stringify(currentCourse, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Đã tải file dự phòng ${fileName}`);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed.lessons || !Array.isArray(parsed.lessons)) {
          notify('File JSON không đúng cấu trúc bài học.', 'err');
          return;
        }
        const normalized: CourseData = {
          courseId: selectedCourseId,
          uiLang: selectedCourseId === 'zh-for-vi' ? 'vi' : 'zh',
          speechLang: selectedCourseId === 'zh-for-vi' ? 'zh-CN' : 'vi-VN',
          lessons: parsed.lessons,
        };
        onUpdateCourse(selectedCourseId, normalized);
        setSelectedLessonIdx(0);
        notify('Đã nạp dữ liệu từ file JSON');
      } catch {
        notify('Lỗi đọc file JSON.', 'err');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E6A63] hover:text-[#1C1B19]"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>Quay lại giao diện học</span>
        </button>

        {notice && (
          <span
            className={`inline-flex items-center gap-1 text-xs font-medium ${
              notice.type === 'ok' ? 'text-[#2A6F5E]' : 'text-[#C93B3B]'
            }`}
          >
            {notice.type === 'ok' ? (
              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
            ) : (
              <AlertCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
            )}
            <span>{notice.text}</span>
          </span>
        )}
      </div>

      {/* Khối điều khiển đồng bộ Google Sheets tự động */}
      <div className="bg-white border border-[#E6E2DA] rounded-lg p-5 space-y-4">
        <div className="space-y-1">
          <h1 className="text-lg font-bold text-[#1C1B19]">
            Soạn & Đồng bộ bài học tự động
          </h1>
          <p className="text-xs text-[#6E6A63] leading-relaxed">
            Bấm <strong>Xuất bản lên Sheet</strong> để lưu thẳng vào tab{' '}
            <code className="text-[#B83B33]">Lessons</code> trên Google Sheets. Học viên vào web sẽ tự đọc bản mới nhất mà không cần anh sửa code hay deploy lại.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              setSelectedCourseId('zh-for-vi');
              setSelectedLessonIdx(0);
            }}
            className={`btn-tactile py-2.5 px-3 rounded-md text-xs font-medium text-left ${
              selectedCourseId === 'zh-for-vi'
                ? 'bg-[#B83B33] text-white border-[#962D26]'
                : 'bg-[#F8F7F4] text-[#1C1B19]'
            }`}
          >
            <span className="block text-[10px] opacity-80">zh-for-vi</span>
            <span>Tiếng Trung cho người Việt</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedCourseId('vi-for-zh');
              setSelectedLessonIdx(0);
            }}
            className={`btn-tactile py-2.5 px-3 rounded-md text-xs font-medium text-left ${
              selectedCourseId === 'vi-for-zh'
                ? 'bg-[#B83B33] text-white border-[#962D26]'
                : 'bg-[#F8F7F4] text-[#1C1B19]'
            }`}
          >
            <span className="block text-[10px] opacity-80">vi-for-zh</span>
            <span>Tiếng Việt cho người Trung</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-2 border-t border-[#E6E2DA]">
          <input
            type="text"
            value={secretCode}
            onChange={(e) => setSecretCode(e.target.value)}
            placeholder="Mã lớp (VD: LOP5NGUOI)"
            className="sm:w-44 px-3 py-2 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md text-xs uppercase focus:outline-none focus:border-[#B83B33]"
          />

          <button
            type="button"
            onClick={handlePublishToSheet}
            disabled={savingSheet}
            className="btn-tactile flex-1 bg-[#B83B33] text-white border-[#962D26] py-2 px-4 rounded-md text-xs font-medium flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>
              {savingSheet
                ? 'Đang lưu lên Google Sheets...'
                : `Xuất bản ${selectedCourseId} lên Sheet`}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleExportJson}
            className="btn-tactile bg-[#F8F7F4] text-[#1C1B19] px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5 text-[#6E6A63]" strokeWidth={1.5} />
            <span>Tải JSON dự phòng</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-tactile bg-[#F8F7F4] text-[#1C1B19] px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1"
          >
            <Upload className="w-3.5 h-3.5 text-[#6E6A63]" strokeWidth={1.5} />
            <span>Nạp JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportJson}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => {
              onResetDefaults(selectedCourseId);
              setSelectedLessonIdx(0);
              notify('Đã khôi phục dữ liệu mặc định');
            }}
            className="ml-auto text-xs text-[#6E6A63] hover:text-[#C93B3B] inline-flex items-center gap-1 py-1.5 px-2"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Khôi phục gốc</span>
          </button>
        </div>
      </div>

      {/* Bộ chọn Bài học */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6A63]">
            Danh sách bài ({lessons.length})
          </span>
          <button
            type="button"
            onClick={handleAddLesson}
            className="btn-tactile bg-white text-[#B83B33] border-[#DCD7CD] px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Thêm bài học</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {lessons.map((lesson, idx) => {
            const active = idx === safeLessonIdx;
            return (
              <button
                key={lesson.id + idx}
                type="button"
                onClick={() => setSelectedLessonIdx(idx)}
                className={`btn-tactile px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#B83B33] text-white border-[#962D26]'
                    : 'bg-white text-[#1C1B19]'
                }`}
              >
                {lesson.id || `Bài ${idx + 1}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Form chỉnh sửa bài đang chọn */}
      {activeLesson && (
        <div className="bg-white border border-[#E6E2DA] rounded-lg p-5 space-y-5">
          <div className="flex items-center justify-between border-b border-[#E6E2DA] pb-3">
            <span className="text-xs font-semibold text-[#B83B33]">
              Thông tin chung của bài
            </span>
            <button
              type="button"
              onClick={() => handleDeleteLesson(safeLessonIdx)}
              className="text-xs text-[#C93B3B] hover:underline inline-flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Xóa bài này</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-[#6E6A63] mb-1">
                Mã bài (ID)
              </label>
              <input
                type="text"
                value={activeLesson.id}
                onChange={(e) =>
                  updateLessonAt(safeLessonIdx, {
                    ...activeLesson,
                    id: e.target.value,
                  })
                }
                className="w-full px-3 py-2 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md text-xs text-[#1C1B19] focus:outline-none focus:border-[#B83B33]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-[#6E6A63] mb-1">
                Tiêu đề bài học
              </label>
              <input
                type="text"
                value={activeLesson.title}
                onChange={(e) =>
                  updateLessonAt(safeLessonIdx, {
                    ...activeLesson,
                    title: e.target.value,
                  })
                }
                className="w-full px-3 py-2 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md text-xs text-[#1C1B19] focus:outline-none focus:border-[#B83B33]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#6E6A63] mb-1">
              Mô tả ngắn
            </label>
            <input
              type="text"
              value={activeLesson.subtitle}
              onChange={(e) =>
                updateLessonAt(safeLessonIdx, {
                  ...activeLesson,
                  subtitle: e.target.value,
                })
              }
              className="w-full px-3 py-2 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md text-xs text-[#1C1B19] focus:outline-none focus:border-[#B83B33]"
            />
          </div>

          <div className="grid grid-cols-3 gap-1.5 bg-[#F8F7F4] p-1 rounded-md border border-[#E6E2DA]">
            <button
              type="button"
              onClick={() => setSectionTab('vocab')}
              className={`py-2 px-2 rounded text-xs font-medium flex items-center justify-center gap-1.5 ${
                sectionTab === 'vocab'
                  ? 'bg-white text-[#B83B33] border border-[#E6E2DA]'
                  : 'text-[#6E6A63]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Từ vựng ({activeLesson.vocab.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setSectionTab('dialogues')}
              className={`py-2 px-2 rounded text-xs font-medium flex items-center justify-center gap-1.5 ${
                sectionTab === 'dialogues'
                  ? 'bg-white text-[#B83B33] border border-[#E6E2DA]'
                  : 'text-[#6E6A63]'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Hội thoại ({(activeLesson.dialogues || []).length})</span>
            </button>

            <button
              type="button"
              onClick={() => setSectionTab('quizzes')}
              className={`py-2 px-2 rounded text-xs font-medium flex items-center justify-center gap-1.5 ${
                sectionTab === 'quizzes'
                  ? 'bg-white text-[#B83B33] border border-[#E6E2DA]'
                  : 'text-[#6E6A63]'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Quiz ({activeLesson.quizzes.length})</span>
            </button>
          </div>

          {sectionTab === 'vocab' && (
            <div className="space-y-4">
              {activeLesson.vocab.map((item, vIdx) => (
                <div
                  key={vIdx}
                  className="p-4 bg-[#F8F7F4] border border-[#E6E2DA] rounded-md space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1C1B19]">
                      Thẻ từ #{vIdx + 1}
                    </span>
                    <div className="flex items-center gap-3">
                      {selectedCourseId === 'zh-for-vi' && (
                        <label className="inline-flex items-center gap-1.5 text-xs text-[#6E6A63] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.enableWriting}
                            onChange={(e) =>
                              handleUpdateVocab(vIdx, {
                                enableWriting: e.target.checked,
                              })
                            }
                            className="accent-[#B83B33]"
                          />
                          <span>Tập viết nét</span>
                        </label>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveVocab(vIdx)}
                        className="text-[#6E6A63] hover:text-[#C93B3B]"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-[#6E6A63] mb-1">
                        Từ vựng chính
                      </label>
                      <input
                        type="text"
                        value={item.target}
                        onChange={(e) =>
                          handleUpdateVocab(vIdx, { target: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 bg-white border border-[#DCD7CD] rounded text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#6E6A63] mb-1">
                        Phiên âm / Thanh điệu
                      </label>
                      <input
                        type="text"
                        value={item.phonetic}
                        onChange={(e) =>
                          handleUpdateVocab(vIdx, { phonetic: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 bg-white border border-[#DCD7CD] rounded text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#6E6A63] mb-1">
                        Nghĩa dịch
                      </label>
                      <input
                        type="text"
                        value={item.meaning}
                        onChange={(e) =>
                          handleUpdateVocab(vIdx, { meaning: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 bg-white border border-[#DCD7CD] rounded text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-[#6E6A63] mb-1">
                        Câu ví dụ
                      </label>
                      <input
                        type="text"
                        value={item.example || ''}
                        onChange={(e) =>
                          handleUpdateVocab(vIdx, { example: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 bg-white border border-[#DCD7CD] rounded text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#6E6A63] mb-1">
                        Nghĩa câu ví dụ
                      </label>
                      <input
                        type="text"
                        value={item.exampleMeaning || ''}
                        onChange={(e) =>
                          handleUpdateVocab(vIdx, {
                            exampleMeaning: e.target.value,
                          })
                        }
                        className="w-full px-2.5 py-1.5 bg-white border border-[#DCD7CD] rounded text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#6E6A63] mb-1">
                      Link file âm thanh .mp3 (tùy chọn)
                    </label>
                    <input
                      type="text"
                      value={item.audioUrl || ''}
                      onChange={(e) =>
                        handleUpdateVocab(vIdx, { audioUrl: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 bg-white border border-[#DCD7CD] rounded text-xs"
                    />
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={handleAddVocab}
                className="btn-tactile w-full bg-[#F8F7F4] py-2.5 rounded-md text-xs font-medium text-[#1C1B19] flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5 text-[#B83B33]" strokeWidth={1.5} />
                <span>Thêm thẻ từ vựng</span>
              </button>
            </div>
          )}

          {sectionTab === 'dialogues' && (
            <div className="space-y-4">
              {(activeLesson.dialogues || []).map((dItem, dIdx) => (
                <div
                  key={dIdx}
                  className="p-4 bg-[#F8F7F4] border border-[#E6E2DA] rounded-md space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1C1B19]">
                      Câu thoại #{dIdx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveDialogue(dIdx)}
                      className="text-[#6E6A63] hover:text-[#C93B3B]"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-[#6E6A63] mb-1">
                        Nhân vật
                      </label>
                      <input
                        type="text"
                        value={dItem.speaker}
                        onChange={(e) =>
                          handleUpdateDialogue(dIdx, { speaker: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 bg-white border border-[#DCD7CD] rounded text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] text-[#6E6A63] mb-1">
                        Câu gốc
                      </label>
                      <input
                        type="text"
                        value={dItem.text}
                        onChange={(e) =>
                          handleUpdateDialogue(dIdx, { text: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 bg-white border border-[#DCD7CD] rounded text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-[#6E6A63] mb-1">
                        Ghi chú ngữ âm / thanh điệu
                      </label>
                      <input
                        type="text"
                        value={dItem.phonetic}
                        onChange={(e) =>
                          handleUpdateDialogue(dIdx, { phonetic: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 bg-white border border-[#DCD7CD] rounded text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#6E6A63] mb-1">
                        Bản dịch nghĩa
                      </label>
                      <input
                        type="text"
                        value={dItem.translation}
                        onChange={(e) =>
                          handleUpdateDialogue(dIdx, {
                            translation: e.target.value,
                          })
                        }
                        className="w-full px-2.5 py-1.5 bg-white border border-[#DCD7CD] rounded text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={handleAddDialogue}
                className="btn-tactile w-full bg-[#F8F7F4] py-2.5 rounded-md text-xs font-medium text-[#1C1B19] flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5 text-[#B83B33]" strokeWidth={1.5} />
                <span>Thêm câu hội thoại</span>
              </button>
            </div>
          )}

          {sectionTab === 'quizzes' && (
            <div className="space-y-4">
              {activeLesson.quizzes.map((qItem, qIdx) => (
                <div
                  key={qIdx}
                  className="p-4 bg-[#F8F7F4] border border-[#E6E2DA] rounded-md space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1C1B19]">
                      Câu hỏi #{qIdx + 1}
                    </span>
                    <div className="flex items-center gap-2">
                      <select
                        value={qItem.type}
                        onChange={(e) =>
                          handleUpdateQuiz(qIdx, {
                            type: e.target.value as 'listening' | 'reading',
                          })
                        }
                        className="px-2 py-1 bg-white border border-[#DCD7CD] rounded text-xs"
                      >
                        <option value="listening">Nghe (Listening)</option>
                        <option value="reading">Đọc (Reading)</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleRemoveQuiz(qIdx)}
                        className="text-[#6E6A63] hover:text-[#C93B3B]"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#6E6A63] mb-1">
                      Đề bài câu hỏi
                    </label>
                    <input
                      type="text"
                      value={qItem.question}
                      onChange={(e) =>
                        handleUpdateQuiz(qIdx, { question: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 bg-white border border-[#DCD7CD] rounded text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-[#6E6A63] mb-1">
                        Từ/câu để máy phát âm
                      </label>
                      <input
                        type="text"
                        value={qItem.speechText || ''}
                        onChange={(e) =>
                          handleUpdateQuiz(qIdx, { speechText: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 bg-white border border-[#DCD7CD] rounded text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#6E6A63] mb-1">
                        Chữ hiển thị trên khung đề
                      </label>
                      <input
                        type="text"
                        value={qItem.promptText || ''}
                        onChange={(e) =>
                          handleUpdateQuiz(qIdx, { promptText: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 bg-white border border-[#DCD7CD] rounded text-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[11px] text-[#6E6A63]">
                      4 lựa chọn (chọn nút tròn bên trái để đánh dấu đáp án đúng)
                    </label>
                    {qItem.options.map((opt, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`quiz-ans-${qIdx}`}
                          checked={qItem.answerIndex === optIdx}
                          onChange={() =>
                            handleUpdateQuiz(qIdx, { answerIndex: optIdx })
                          }
                          className="accent-[#2A6F5E] cursor-pointer"
                        />
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) =>
                            handleUpdateQuizOption(qIdx, optIdx, e.target.value)
                          }
                          className={`w-full px-2.5 py-1.5 border rounded text-xs ${
                            qItem.answerIndex === optIdx
                              ? 'bg-[#2A6F5E]/10 border-[#2A6F5E] font-medium'
                              : 'bg-white border-[#DCD7CD]'
                          }`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={handleAddQuiz}
                className="btn-tactile w-full bg-[#F8F7F4] py-2.5 rounded-md text-xs font-medium text-[#1C1B19] flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5 text-[#B83B33]" strokeWidth={1.5} />
                <span>Thêm câu hỏi trắc nghiệm</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
