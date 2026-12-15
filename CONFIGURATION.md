# Cấu hình các phần mới

Giao diện, Spotify Embed, điều khiển Pomodoro và nhiệm vụ giữ theo bản ban đầu. Thanh dọc chỉ được chuyển thành dock ngang ẩn ở cạnh dưới. Các tính năng khác không được viết lại.

## Video / GIF nền

Xem [hướng dẫn thư mục media](media/README.md). Hiện chưa có video/GIF của bạn nên nền để trống, không thay bằng YouTube hoặc cảnh tự thiết kế. Đặt tệp vào thư mục `media`, thêm tên/đường dẫn vào `media/spaces.json`, rồi commit/push để dùng trên GitHub Pages. Hoặc chọn tệp từ máy để dùng trong phiên hiện tại.

## Google Calendar

Lịch chỉ xem, không có thêm/sửa/xóa sự kiện. Chọn ngày để xem sự kiện bên cạnh; trên màn hình nhỏ hai phần xếp dọc. Đồng bộ từ lịch chính Google khi bấm nút, trong khoảng ±12 tháng. Có xử lý sự kiện lặp được Google mở rộng và sự kiện nhiều ngày. Bản lưu được giữ trên trình duyệt để đọc lại khi mở web; không tự cập nhật nền.

1. Trong Google Cloud Console, bật Google Calendar API.
2. Cấu hình OAuth consent screen. Nếu ở chế độ Testing, thêm tài khoản vào Test users.
3. Tạo OAuth Client ID loại Web application. Thêm `https://alex-musk.github.io` vào Authorized JavaScript origins, không thêm `/Focus-on-Study/`. Khi thử local, thêm đúng origin đang dùng, ví dụ `http://127.0.0.1:8765`.
4. Mở Lịch → bánh răng, dán Client ID và bấm Đồng bộ Google. Chỉ xin quyền `calendar.events.readonly`. Không dùng client secret trong frontend.

Client ID và bản lưu sự kiện nằm trong localStorage. Token chỉ nằm trong bộ nhớ, hết phiên/hết hạn cần kết nối lại. Ngắt kết nối giữ bản lưu sự kiện. Trình duyệt mở trực tiếp `file://` không dùng được OAuth; cần chạy HTTP localhost hoặc HTTPS.

## Âm thanh và âm lượng nhạc

Sáu bản ghi mưa, quán cà phê, sóng biển, gió, lửa trại và chim hót được lưu trực tiếp trong `assets/audio`, không hotlink nguồn ngoài. Ghi công/giấy phép ở [CREDITS](assets/audio/CREDITS.md). Ba màu nhiễu trắng/hồng/nâu tạo bằng Web Audio; chuông nhiệm vụ và báo hết giờ cũng được tạo trên máy.

Thanh âm lượng Nhạc điều khiển YouTube qua IFrame API. Spotify Embed vẫn giữ nguyên nhưng không có API điều chỉnh âm lượng từ widget ngoài; thanh trượt bị vô hiệu hóa và có ghi chú rõ khi chọn Spotify. Cần chỉnh bằng điều khiển có sẵn của trình phát hoặc âm lượng ứng dụng/trình duyệt/hệ thống. Không có thanh trượt giả và không đăng nhập Spotify thay người dùng.

## Xác minh

Đã kiểm tra cú pháp JS, giữ nguyên màu kính/bo góc cũ, đồng hồ HH:mm trong suốt, dock hover, lịch chỉ xem và đồng bộ dữ liệu Google giả lập (bao gồm sự kiện nhiều ngày), giải mã sáu tệp âm thanh thật, và chọn GIF từ thư mục. OAuth tài khoản Google và âm lượng YouTube thực tế cần cấu hình/tài khoản/nội dung nhúng phù hợp để kiểm thử đầu-cuối.
