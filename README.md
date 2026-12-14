# Focus Space

Web tĩnh. Mở bằng Live Server hoặc chạy `python -m http.server 8080` rồi truy cập http://localhost:8080.

- Giao diện kính xám bo tròn, không có chữ giới thiệu trên nền. Dock ở giữa dưới, hiện khi rê chuột hoặc focus bằng Tab.
- Đồng hồ trong suốt chỉ hiện HH:mm; nút ẩn hiện khi hover/focus. Kéo từ vùng phía trên đồng hồ để đổi vị trí.
- Pomodoro 25/5/15 phút và thời lượng tùy chỉnh.
- Lịch chỉ xem: tháng bên trái, sự kiện của ngày chọn bên phải (xếp dọc trên điện thoại). Không có thêm/sửa/xóa sự kiện. Dữ liệu cũ trên máy được giữ.
- Bánh răng trong lịch mở cấu hình đồng bộ Google. Quyền chỉ đọc; không gửi dữ liệu lên Google. Lấy sự kiện lịch chính trong ±12 tháng mỗi lần bấm đồng bộ.
- Nhạc: khung nhúng YouTube chính thức nhận link YouTube Music/YouTube; bài hát, ảnh và điều khiển do YouTube hiển thị, không tự dựng hàng đợi. Âm lượng nhạc ở widget Âm thanh. Không phải bản nhúng toàn bộ ứng dụng YouTube Music; không có hàng đợi đề xuất cá nhân bên ngoài trình phát. Playlist nhúng được phát theo danh sách của YouTube. Nội dung chặn nhúng phải mở trực tiếp.
- Không gian: cảnh CSS hoặc ảnh/GIF/video trên máy (tệp chỉ dùng trong phiên hiện tại). Nguồn clip gợi ý: Pexels, Pixabay, Mixkit; kiểm tra giấy phép từng tệp.
- Bảy lớp âm tổng hợp qua Web Audio. Quán cà phê là tiếng nền mô phỏng; không phải bản ghi hội thoại. Âm lượng nhạc chỉnh độc lập.
- Nhiệm vụ lưu trên trình duyệt.

## Google Calendar

1. Trong Google Cloud Console, bật Google Calendar API.
2. Cấu hình OAuth consent screen; thêm tài khoản Test users nếu đang Testing.
3. Tạo OAuth Client ID loại Web. Thêm origin vào Authorized JavaScript origins: `http://localhost:8080` khi chạy local hoặc `https://alex-musk.github.io` khi chạy GitHub Pages (không thêm đường dẫn repo).
4. Mở Lịch → bánh răng, nhập Client ID và bấm Đồng bộ Google. Không cần client secret.

Token chỉ giữ trong bộ nhớ. Client ID và bản lưu sự kiện nằm trong localStorage. Ngắt kết nối không xóa bản lưu. Không có đồng bộ nền. Sự kiện nhiều ngày hiện tại chỉ được đánh dấu ở ngày bắt đầu.

## Kiểm tra

`node --check app.js` và kiểm tra UI trong trình duyệt. OAuth cần Client ID và tài khoản thực; YouTube cần nội dung được cho phép nhúng. Đã kiểm tra tạo URL iframe từ bài/playlist và thay link phát; phát nhạc thực tế phụ thuộc nội dung cho phép nhúng.
