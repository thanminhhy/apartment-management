# Room form

## Yêu cầu
- Ai dùng: admin quản lý nhà trọ.
- Cần làm gì: Thêm phòng mới bằng cách nhập số phòng, giá thuê hàng tháng và tình trạng thuê.
- Kết quả mong muốn: Đây là form để điền thông tin phòng, dùng để hiển thị cho khách hàng đến hệ thống xem. Nếu thêm thành công thì hiện thông báo thành công ngay trên trang, xóa trống form, và phòng mới xuất hiện trong danh sách. Nếu tải lại trang thì phòng mới thêm sẽ bị mất vì chưa có database để lưu.

## Phân tích
- Dữ liệu liên quan: `roomNumber` (kiểu `string`), `monthlyRent` (kiểu `number`), `isRented` (kiểu `boolean`) và `id`. Tạm thời `id` được tạo giả; sau này có database thì database sẽ tự tăng `id`.
- Quy tắc nghiệp vụ: Giá thuê không được để trống, không bằng 0 và không là số âm. Ô "đã thuê" mặc định không chọn khi mở form (và sau khi thêm xong, form được xóa trống về mặc định).
- Trường hợp đặc biệt / lỗi:
	+ Nếu `roomNumber` đã tồn tại thì phải báo dưới ô nhập khi submit form để admin biết số phòng đã tồn tại.
	+ Nếu số phòng để trống khi submit thì báo dưới ô nhập cho admin biết.
	+ Nếu giá để trống, bằng 0 hoặc âm thì phải báo dưới ô nhập cho admin biết rằng giá phòng phải có giá trị và lớn hơn 0.
- Câu hỏi còn chưa rõ:
	+ Số phòng có cắt khoảng trắng thừa trước khi so trùng không (" 101" có bằng "101" không)?

## Không làm trong phạm vi này
- Trang admin/user riêng, ẩn phòng đã thuê khỏi người dùng.