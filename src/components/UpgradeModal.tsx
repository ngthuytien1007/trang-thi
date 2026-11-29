import React from 'react';
import { X, Lock, Sparkles, MessageCircle, Check } from 'lucide-react';
import { CourseCombo, CourseData, UserAccount } from '../types';
import { TEACHER_CONTACT } from '../data/courses';

interface UpgradeModalProps {
  isOpen: boolean;
  user: UserAccount;
  course: CourseData;
  combos: CourseCombo[];
  onClose: () => void;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  isOpen,
  user,
  course,
  combos,
  onClose,
}) => {
  if (!isOpen) return null;

  const matchingCombo = combos.find((cb) => cb.courseIds.includes(course.courseId));
  const formatVnd = (n?: number) =>
    typeof n === 'number' ? `${n.toLocaleString('vi-VN')}đ` : 'Liên hệ';

  const zaloMessage = encodeURIComponent(
    `Chào thầy Thành, mình là ${user.fullName} (tài khoản: ${user.username}). Mình muốn đăng ký mở khóa "${course.title}"${
      matchingCombo ? ` hoặc gói "${matchingCombo.title}"` : ''
    }.`
  );

  return (
    <div className="fixed inset-0 z-50 bg-[#1C1B19]/55 flex items-center justify-center p-4">
      <div className="bg-[#F8F7F4] border border-[#E6E2DA] rounded-lg w-full max-w-xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 border-b border-[#E6E2DA] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-md bg-[#B83B33]/10 text-[#B83B33] flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1C1B19]">
                Mở khóa toàn bộ giáo trình
              </h3>
              <p className="text-xs text-[#6E6A63]">
                Bài 1 mở miễn phí để học thử. Nâng cấp để học trọn bộ & nhận hỗ trợ từ giáo viên.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#6E6A63] hover:text-[#1C1B19]"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* So sánh Mua lẻ vs Mua Combo tiết kiệm */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Gói mua lẻ khóa hiện tại */}
          <div className="bg-white border border-[#E6E2DA] rounded-lg p-4 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6A63]">
                Gói mua lẻ 1 khóa
              </span>
              <h4 className="text-sm font-bold text-[#1C1B19] leading-snug">
                {course.title}
              </h4>
              <div className="pt-1">
                <span className="text-xl font-bold text-[#1C1B19]">
                  {formatVnd(course.price)}
                </span>
                {course.originalPrice && (
                  <span className="text-xs text-[#6E6A63] line-through ml-2">
                    {formatVnd(course.originalPrice)}
                  </span>
                )}
              </div>
              <ul className="text-xs text-[#6E6A63] space-y-1.5 pt-2">
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#2A6F5E]" strokeWidth={2} />
                  <span>Mở khóa toàn bộ {course.lessons.length} bài giảng</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#2A6F5E]" strokeWidth={2} />
                  <span>Chấm điểm & giáo viên nhắc lỗi sai</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Gói Combo giảm sâu */}
          {matchingCombo && (
            <div className="bg-white border-2 border-[#B83B33] rounded-lg p-4 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-[#B83B33] text-white px-2 py-0.5 rounded">
                  <Sparkles className="w-3 h-3" strokeWidth={1.5} />
                  {matchingCombo.badge}
                </span>
                <h4 className="text-sm font-bold text-[#1C1B19] leading-snug">
                  {matchingCombo.title}
                </h4>
                <div className="pt-1">
                  <span className="text-xl font-bold text-[#B83B33]">
                    {formatVnd(matchingCombo.comboPrice)}
                  </span>
                  <span className="text-xs text-[#6E6A63] line-through ml-2">
                    {formatVnd(matchingCombo.originalTotalPrice)}
                  </span>
                </div>
                <p className="text-xs text-[#6E6A63] leading-relaxed">
                  {matchingCombo.description}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Nút liên hệ kích hoạt nhanh qua Zalo / WeChat */}
        <div className="bg-white border border-[#E6E2DA] rounded-lg p-4 space-y-3">
          <p className="text-xs text-[#1C1B19] leading-relaxed">
            Nhắn trực tiếp cho giáo viên kèm tên tài khoản{' '}
            <strong className="text-[#B83B33]">{user.username}</strong> để kích hoạt mở khóa ngay sau 1 phút:
          </p>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <a
              href={`https://zalo.me/${TEACHER_CONTACT.zaloPhone}?text=${zaloMessage}`}
              target="_blank"
              rel="noreferrer"
              className="btn-tactile flex-1 bg-[#B83B33] text-white border-[#962D26] py-2.5 px-4 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
              <span>Nhắn Zalo Kích Hoạt ({TEACHER_CONTACT.zaloPhone})</span>
            </a>

            <div className="flex-1 bg-[#F8F7F4] border border-[#DCD7CD] py-2.5 px-3 rounded-md text-xs text-center font-medium text-[#1C1B19]">
              WeChat: <strong>{TEACHER_CONTACT.wechatId}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
