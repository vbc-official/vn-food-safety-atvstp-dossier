---
name: vn-food-safety-atvstp-dossier
description: Thẩm định nhãn thực phẩm theo NĐ 43/2017/NĐ-CP và NĐ 111/2021/NĐ-CP, phân loại thủ tục Tự công bố hoặc Đăng ký bản công bố theo NĐ 15/2018/NĐ-CP, kiểm tra hiệu lực phiếu kiểm nghiệm ISO/IEC 17025, lập danh mục chỉ tiêu kiểm nghiệm QCVN và xuất Bản tự công bố sản phẩm Mẫu số 01 chuẩn A4 NĐ 30/2020/NĐ-CP.
---

# Hướng Dẫn Vận Hành Kỹ Năng Hồ Sơ ATVSTP Việt Nam

Kỹ năng này giúp chuẩn hóa quy trình rà soát hồ sơ an toàn thực phẩm, kiểm tra nội dung ghi nhãn bắt buộc và kết xuất biểu mẫu hành chính tại Việt Nam.

## Khi nào sử dụng kỹ năng này

Kích hoạt kỹ năng khi người dùng cần:
- Rà soát, đối chiếu nội dung ghi nhãn hàng hóa thực phẩm sản xuất trong nước hoặc nhập khẩu theo Nghị định 43/2017/NĐ-CP và Nghị định 111/2021/NĐ-CP.
- Xác định sản phẩm thuộc diện **Tự công bố sản phẩm** (Điều 4) hay **Đăng ký bản công bố sản phẩm** (Điều 6) theo Nghị định 15/2018/NĐ-CP.
- Kiểm tra tính hợp lệ của phiếu kết quả kiểm nghiệm an toàn thực phẩm (thời hạn 12 tháng và chứng nhận ISO/IEC 17025).
- Lập danh mục chỉ tiêu kiểm nghiệm tham khảo (vi sinh vật, kim loại nặng, độc tố vi nấm, hóa lý) theo từng nhóm sản phẩm và QCVN tương ứng.
- Tạo **Bản tự công bố sản phẩm (Mẫu số 01 - Phụ lục I Nghị định 15/2018/NĐ-CP)** trình bày chuẩn khổ A4 theo Nghị định 30/2020/NĐ-CP.

## Quy trình thực hiện chuẩn

### Bước 1: Thu thập và chuẩn hóa dữ liệu sản phẩm
Đọc tệp JSON mô tả sản phẩm đầu vào hoặc thu thập từ người dùng các thông tin cốt lõi theo cấu trúc của `templates/sample-food-product.json`:
- Thông tin doanh nghiệp: tên tổ chức/cá nhân, mã số thuế, địa chỉ, điện thoại, email.
- Thông tin sản phẩm: tên sản phẩm, nhóm sản phẩm (`category`), nguồn gốc (`trong_nuoc` hoặc `nhap_khau`), thông tin nhà nhập khẩu (nếu có).
- Nội dung nhãn dự kiến: tên hàng hóa, thành phần, định lượng, ngày sản xuất, hạn sử dụng, hướng dẫn sử dụng, hướng dẫn bảo quản, thông tin cảnh báo, xuất xứ.
- Thông tin kiểm nghiệm: số phiếu kiểm nghiệm, ngày cấp phiếu, tên phòng kiểm nghiệm, trạng thái đạt chuẩn `ISO/IEC 17025`.

### Bước 2: Thẩm định nhãn và phân loại công bố
Chạy công cụ Python để kiểm tra tự động:
```bash
python scripts/label_atvstp_auditor.py --input templates/sample-food-product.json
```
Kiểm tra kỹ các cảnh báo thiếu trường nhãn bắt buộc, lỗi hết hạn phiếu kiểm nghiệm (> 12 tháng) hoặc trường hợp sản phẩm phải chuyển sang thủ tục **Đăng ký bản công bố sản phẩm** tại Cục An toàn thực phẩm / Chi cục ATVSTP.

### Bước 3: Lập kế hoạch chỉ tiêu kiểm nghiệm
Chạy công cụ TypeScript để lấy danh sách chỉ tiêu kiểm nghiệm theo nhóm sản phẩm:
```bash
node scripts/testing_criteria_planner.ts --input templates/sample-food-product.json
```
Đối chiếu với `references/thu-tuc-tu-cong-bo-nghi-dinh-15.md` để bổ sung chỉ tiêu đặc thù nếu sản phẩm có phụ gia hoặc nguyên liệu nhạy cảm.

### Bước 4: Kết xuất Bản tự công bố sản phẩm Mẫu số 01
Chỉ kết xuất Mẫu số 01 khi sản phẩm thuộc diện **Tự công bố sản phẩm**:
```bash
node scripts/self_declaration_nd30.js --input templates/sample-food-product.json --output output/ban-tu-cong-bo.html
```
Kiểm tra lại tệp HTML kết xuất để đảm bảo đúng quốc hiệu, tiêu ngữ, thông tin doanh nghiệp, bảng chỉ tiêu an toàn thực phẩm và phần cam kết của tổ chức/cá nhân.

## Tài liệu tham chiếu nội bộ

- [Quy định ghi nhãn hàng hóa NĐ 43/2017 và NĐ 111/2021](references/quy-dinh-ghi-nhan-nd43-nd111.md)
- [Thủ tục Tự công bố và Đăng ký bản công bố NĐ 15/2018](references/thu-tuc-tu-cong-bo-nghi-dinh-15.md)
- [Hồ sơ sản phẩm mẫu JSON](templates/sample-food-product.json)
- [Biểu mẫu Bản tự công bố Mẫu số 01 HTML](templates/ban-tu-cong-bo-mau01-nd30.html)

## Lưu ý tuân thủ

- Luôn sử dụng dữ liệu giả lập khi chạy thử nghiệm, không đưa thông tin cá nhân hoặc bí mật kinh doanh thật vào mã nguồn mẫu.
- Kết quả phân tích từ công cụ mang tính hỗ trợ rà soát kỹ thuật; doanh nghiệp cần đối chiếu bản gốc văn bản quy phạm pháp luật hiện hành và hướng dẫn của cơ quan quản lý địa phương trước khi nộp hồ sơ chính thức.
