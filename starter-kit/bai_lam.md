# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 02
- **Họ tên:** Đỗ Hồng Kỳ
- **Lớp:** CNTT3
- **Link repository:** hongky06/DOHONGKY_HN_KS24_CNTT3_Frontend_DGNL
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** 7a23385
- **Phiên bản Node.js (gõ `node -v`):** v24.21.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy npm run api:cham ở thư mục booknest_admin.
2. Mở trang /products.
3. Nhập lần lượt từ khoá "tieu" rồi nhanh chóng xoá ô tìm kiếm để trở về Tất cả.
4. Chờ ít nhất 2,5 giây để quan sát kết quả.
```

Kết quả hiển thị:

```text
Với hook AI ban đầu, sau khi ô tìm kiếm đã trống, danh sách vẫn có thể chuyển sang
danh sách kết quả của "tieu" trở lại khi request chậm của "tieu" hoàn tất sau cùng.
```

Kết quả đúng:

```text
Danh sách phải luôn là danh sách không lọc (hoặc danh sách của từ khoá mới nhất)
tương ứng với nội dung ô tìm kiếm hiện tại. Khi ô tìm kiếm trống, tất cả sản phẩm
được hiển thị ngay khi request mới hoàn tất và không bị request "tieu" cũ ghi đè.
```

#### b) Vì sao hook hiển thị sai

Hook AI dùng kết quả của mỗi request theo thứ tự response trả về, không kiểm tra
request đó còn là request mới nhất hay đã bị thay đổi. Vì request "tieu" ở chế độ
chậm mất 2,5 giây còn request mới nhanh hơn, response cũ có thể về sau và ghi đè
dữ liệu mới nhất vào state.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Viết custom hook tải sản phẩm theo q, category, status và page, tránh kết quả cũ ghi đè kết quả mới | `src/hooks/useProductSearch.js`: AbortController, số thứ tự request, debounce 500 ms cho q | Sửa | Giữ ý tưởng chia hook và kiểm tra response nhưng bổ sung hủy bằng AbortController, bỏ qua response cũ và xử lý lỗi server rõ ràng | Chạy `npx vite build`: build thành công; chạy API mock thực và gọi `/api/products?page=1&limit=8`: trả 8 sản phẩm, tổng `total: 120` |
| 2 | Viết trang danh sách đồng bộ q/category/status/page với URL, thêm loading/error/empty/pagination và tự động xếp trang hợp lệ | `src/App.jsx`: `useSearchParams`, useProductSearch, các data-testid và điều khiển phân trang | Sửa | Giữ luồng React Router; bổ sung chuẩn hoá page, debounce thông qua hook, clamp page theo total, retry và dialog xoá hiện có | Chạy `npm run tu-kiem-tra`: file có test được ghi chú nên Vitest không tìm thấy test; `npx vite build` thành công; API/Pha 2 chạy được tại cổng 3001 |

## Ghi chú (không tính điểm)

- Từ khoá chỉ có khoảng trắng: ô tìm kiếm được chuẩn hoá bằng `trim()`; chuỗi rỗng được xoá khỏi URL và hook gửi `q` rỗng để lấy toàn bộ danh sách.
- `page=-3` hoặc `page=abc`: URL không hợp lệ được chuẩn hoá về `page=1`.
- `page=999` khi API chỉ có ít trang: sau khi có `total`, trang hiện tại tự được chuyển về trang cuối hợp lệ.
