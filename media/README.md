# Không gian video / GIF

Đặt video MP4/WebM hoặc ảnh GIF/JPG/PNG vào thư mục này. Đăng ký trong `spaces.json`, ví dụ:

```json
[
  { "name": "Mưa cửa sổ", "src": "media/rain.mp4" },
  { "name": "Góc học tập", "src": "media/study.gif" }
]
```

Đường dẫn tính từ gốc website, phân biệt chữ hoa/thường trên GitHub Pages. Cảnh đầu tiên là mặc định. Video được lặp và tắt tiếng; chọn MP4 H.264 để tương thích tốt. Chỉ đưa lên GitHub nội dung bạn có quyền sử dụng. File lớn hơn 100 MB không thể push GitHub thông thường.

Mục Không gian cũng nhận đường dẫn `media/ten-file.mp4` và cho chọn tệp từ máy. Tệp chọn trên máy chỉ dùng trong phiên hiện tại, không tự tải lên GitHub. Chạy bằng Live Server/HTTP để đọc được danh sách JSON; khi mở file HTML trực tiếp vẫn chọn được tệp từ máy.
