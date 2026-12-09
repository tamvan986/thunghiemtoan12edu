# Toán 12 Edu — Kho Học Liệu & Thi Trực Tuyến

Hệ thống ôn tập, kho học liệu và thi trực tuyến Toán lớp 12 chuẩn định dạng mới của Bộ GD&ĐT (3 phần: Trắc nghiệm 4 lựa chọn, Đúng/Sai tính điểm lũy tiến, Trả lời ngắn), hỗ trợ hiển thị công thức LaTeX và AI Gemini (`gemini-3.8-flash`).

## Hướng dẫn triển khai lên Vercel & Neon Postgres

1. **Khởi tạo Database (Neon.tech):**
   - Tạo dự án mới trên Neon, mở **SQL Editor**, dán toàn bộ nội dung file `schema.sql` và bấm **Run**.
   - Sao chép chuỗi kết nối `DATABASE_URL`.
2. **Đẩy mã nguồn lên GitHub:**
   - Giải nén gói mã nguồn này và push lên repository GitHub của bạn.
3. **Triển khai lên Vercel:**
   - Import repository từ GitHub vào Vercel.
   - Khai báo 3 biến môi trường (tham khảo `.env.example`):
     - `DATABASE_URL`
     - `SESSION_SECRET`
     - `GEMINI_API_KEY` *(tùy chọn)*
   - Bấm **Deploy**.
4. **Tạo tài khoản Quản trị viên:**
   - Truy cập ứng dụng vừa deploy -> **Giáo viên** -> Tạo tài khoản đầu tiên (tự động nhận quyền `admin` và đóng đăng ký tự do).
