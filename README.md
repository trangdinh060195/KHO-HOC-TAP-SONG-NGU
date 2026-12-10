# KHO HỌC TẬP SONG NGỮ – Tích hợp khối 2 và khối 3

Dự án này gom hai ứng dụng gốc vào một website có trang chủ chung. Trang chủ hiển thị hai khối và tên giáo viên phụ trách; khi chọn khối, ứng dụng tương ứng được mở trong khung học tập, có thanh điều hướng chung để quay về trang chủ hoặc đổi khối.

## Cấu trúc

- `src/` – trang chủ chung và giao diện điều hướng.
- `grade2/` – mã nguồn gốc website lớp 2 (giữ các phân hệ, Firebase, dữ liệu và tài nguyên riêng).
- `grade3/` – mã nguồn gốc website lớp 3 (giữ các phân hệ, dữ liệu và tài nguyên riêng).
- `dist/` – sản phẩm sau khi build.

## Chạy thử / build

Yêu cầu Node.js 20.19+ hoặc 22.12+ và npm.

```bash
npm install
npm run dev
```

Lệnh build để tạo một bộ website tĩnh:

```bash
npm run build
npm run preview
```

Sau build, thư mục `dist/` là thư mục cần deploy lên hosting hỗ trợ static files. Đường dẫn chính là `/`; hai ứng dụng con nằm ở `/grade2/` và `/grade3/`.

## Cấu hình trước khi xuất bản

1. Mở `grade2/firebase-applet-config.json` và kiểm tra cấu hình Firebase đúng dự án lớp 2. Không thay bằng cấu hình lớp 3 nếu chưa di chuyển dữ liệu có kế hoạch.
2. Nếu dùng Google Authentication, thêm domain triển khai mới vào Firebase Authentication > Settings > Authorized domains. Kiểm tra cấu hình OAuth popup sau khi deploy.
3. Kiểm tra quyền truy cập Firestore và các quy tắc bảo mật trước khi cho học sinh sử dụng. Không mở quyền đọc/ghi công khai chỉ để tiện truy cập.
4. Kiểm tra các tính năng tải/xuất file, âm thanh, camera/micro (nếu có) trong iframe sau khi deploy.
5. Hai ứng dụng hiện vẫn lưu tiến độ theo các khóa riêng: lớp 2 dùng tiền tố `mva_grade2_`; lớp 3 dùng `mva3_`. Không xóa dữ liệu trình duyệt cũ khi chưa sao lưu.

## Giới hạn cần biết

Đây là tích hợp ở cấp website/điều hướng: hai ứng dụng gốc được giữ nguyên trong hai phân hệ, dùng chung trang chủ và thanh điều hướng ngoài. Chưa có cơ sở dữ liệu học sinh tập trung, tài khoản dùng chung, hay bảng thống kê liên khối. Muốn hợp nhất các chức năng đó thực sự cần thiết kế schema, phân quyền, di chuyển dữ liệu và kiểm thử bảo mật riêng; không nên tự động trộn hai hệ thống lưu trữ hiện tại.

Việc build chưa được xác nhận trong môi trường tạo file này vì quá trình cài dependencies bị timeout. Cần chạy `npm install` và `npm run build` trên máy có kết nối npm trước khi deploy.
