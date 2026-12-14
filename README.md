# Focus Space

Trang web tĩnh, không cần bước build. Chạy bằng VS Code Live Server hoặc `python -m http.server 8080`, rồi mở http://localhost:8080.

## Công cụ

- Dock ở giữa cạnh dưới, hiện khi đưa chuột xuống hoặc focus bằng phím Tab.
- Pomodoro: 25/5/15 phút, thời lượng tùy chỉnh, bắt đầu/tạm dừng/đặt lại. Đồng hồ riêng hiển thị giờ thiết bị.
- Không gian: ba cảnh CSS chuyển động; chọn ảnh, GIF hoặc video trên máy. Tệp chỉ dùng trong phiên hiện tại. Nguồn gợi ý: Pexels, Pixabay, Mixkit (kiểm tra giấy phép từng tệp).
- Bảy lớp âm tổng hợp qua Web Audio, không dùng nguồn audio bên ngoài. Quán cà phê là mô phỏng tiếng nền, không phải bản thu hội thoại. Âm lượng nhạc điều khiển độc lập.
- Nhạc: dán link YouTube Music/YouTube bài hát hoặc playlist. Phát qua YouTube IFrame API; nội dung chặn nhúng phải mở trực tiếp.
- Lịch và nhiệm vụ lưu bằng localStorage của trình duyệt, không đồng bộ giữa thiết bị nếu chưa kết nối Google.

## Google Calendar

1. Trong Google Cloud Console, tạo project và bật Google Calendar API.
2. Cấu hình OAuth consent screen; nếu ứng dụng đang Testing, thêm tài khoản vào Test users.
3. Tạo OAuth Client ID loại Web application. Thêm origin đang sử dụng vào Authorized JavaScript origins, ví dụ `http://localhost:8080` (khớp cả port). Khi triển khai dùng HTTPS.
4. Mở Lịch → Đồng bộ Google Calendar, nhập Client ID và bấm Kết nối & đồng bộ. Không dùng client secret trong trang web.

Mỗi lần bấm đồng bộ: sự kiện local chưa gửi được tạo trên lịch Google chính; sự kiện Google trong ±12 tháng được lấy về và cập nhật. Không tự đồng bộ nền, không hỗ trợ sửa sự kiện trong giao diện, không đồng bộ xóa. Xóa bản local của sự kiện Google không xóa bản Google và sự kiện có thể trở lại sau đồng bộ. Token chỉ giữ trong bộ nhớ phiên, không lưu localStorage. Client ID được lưu để dùng lại.

Nhập/xuất ICS hỗ trợ sự kiện đơn lẻ, cả ngày hoặc có giờ (giờ local / UTC). Import bỏ qua RRULE, RECURRENCE-ID và TZID; không mở rộng lịch lặp lại. Sự kiện nhiều ngày chỉ được đánh dấu ở ngày bắt đầu. Import trùng UID được bỏ qua. Khi cần độ trung thực đầy đủ cho lịch lặp lại hoặc múi giờ chuyên biệt, dùng kết nối Google.

## Kiểm tra

- `node --check app.js`
- Đã kiểm tra trình duyệt: tạo sự kiện local, preset Pomodoro và bắt đầu/tạm dừng, bộ trộn/tắt âm, nhập nhiệm vụ dưới dạng text an toàn, bố cục widget 390px.
- OAuth Google và phát YouTube thật cần tài khoản/Client ID/nội dung được cho phép nhúng, chưa được xác minh end-to-end trong phiên phát triển.
