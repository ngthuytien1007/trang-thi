# Cổng Học Tập Song Ngữ Đa Khóa (Chuẩn Udemy Layout)

## Tính năng chính trong phiên bản v2.0
1. **Đăng nhập phân quyền học viên & giáo viên (`src/pages/LoginPage.tsx`)**: Quản lý tài khoản, mật khẩu và danh sách khóa học được cấp quyền trực tiếp trên tab `Users` của Google Sheets.
2. **Danh mục nhiều khóa học (`src/pages/CourseCatalogPage.tsx`)**: Hỗ trợ 1 học viên học nhiều khóa (4 khóa chuẩn thị trường Việt – Trung đã dựng sẵn trong `src/data/courses.ts`), theo dõi tiến độ `%` riêng từng khóa.
3. **Phòng học kiểu Udemy (`src/pages/ClassroomPage.tsx`)**:
   - Trình phát video tự nhận diện **YouTube**, **Google Drive**, hoặc file **`.mp4`** (`src/utils/video.ts`).
   - Thanh danh mục bài giảng bên phải hiển thị tiến độ, trạng thái hoàn thành và nút **Bài trước / Bài tiếp theo**.
   - 3 tab thực hành ngay dưới video: Từ vựng Flashcard, Tập viết chữ Hán / Luyện nghe chậm `0.75x`, và Kiểm tra trắc nghiệm có giải thích đáp án + tự động đồng bộ điểm.
4. **Bảng điểm cá nhân (`src/pages/GradesPage.tsx`)**: Tổng hợp điểm cao nhất và trạng thái hoàn thành trên toàn bộ khóa học.
