# Hồ Sơ An Toàn Thực Phẩm & Ghi Nhãn Hàng Hóa Việt Nam (ATVSTP)

Bộ công cụ chuyên sâu hỗ trợ doanh nghiệp thực phẩm, cơ sở sản xuất và đơn vị nhập khẩu tại Việt Nam rà soát nhãn sản phẩm, phân loại thủ tục công bố, lập kế hoạch chỉ tiêu kiểm nghiệm và tạo Bản tự công bố sản phẩm chuẩn thể thức hành chính.

## Căn cứ pháp lý áp dụng

- **Nghị định 15/2018/NĐ-CP**: Quy định chi tiết thi hành một số điều của Luật An toàn thực phẩm (phân loại sản phẩm Tự công bố theo Điều 4 và Đăng ký bản công bố theo Điều 6, Mẫu số 01 Phụ lục I).
- **Nghị định 43/2017/NĐ-CP** và **Nghị định 111/2021/NĐ-CP**: Quy định về nhãn hàng hóa (các nội dung bắt buộc trên nhãn thực phẩm sản xuất trong nước và nhập khẩu, cách ghi định lượng, xuất xứ, ngày sản xuất, hạn sử dụng, thành phần và cảnh báo).
- **Nghị định 30/2020/NĐ-CP**: Quy chuẩn thể thức, kỹ thuật trình bày văn bản hành chính khổ A4 (lề trang, quốc hiệu, tiêu ngữ, phông chữ Times New Roman).
- **Hệ thống QCVN hiện hành**: QCVN 8-1:2011/BYT (độc tố vi nấm), QCVN 8-2:2011/BYT (kim loại nặng), QCVN 8-3:2012/BYT (ô nhiễm vi sinh vật), QCVN 6-2:2010/BYT (đồ uống không cồn).

## Tính năng chính

1. **Thẩm định nhãn & phân loại công bố (`scripts/label_atvstp_auditor.py`)**:
   - Kiểm tra đầy đủ các trường thông tin bắt buộc trên nhãn theo NĐ 43/2017/NĐ-CP và NĐ 111/2021/NĐ-CP.
   - Phân loại tự động thủ tục **Tự công bố sản phẩm** (Điều 4 NĐ 15/2018) hay **Đăng ký bản công bố sản phẩm** (Điều 6 NĐ 15/2018).
   - Kiểm tra hiệu lực phiếu kết quả kiểm nghiệm an toàn thực phẩm (thời hạn không quá 12 tháng tính đến ngày nộp hồ sơ và điều kiện phòng kiểm nghiệm đạt chuẩn ISO/IEC 17025).

2. **Lập kế hoạch chỉ tiêu kiểm nghiệm (`scripts/testing_criteria_planner.ts`)**:
   - Đề xuất danh mục chỉ tiêu kiểm nghiệm bắt buộc (vi sinh vật, kim loại nặng, độc tố vi nấm, hóa lý chủ yếu) theo từng nhóm sản phẩm thực phẩm.
   - Đối chiếu trực tiếp với các Quy chuẩn kỹ thuật quốc gia (QCVN) tương ứng.

3. **Kết xuất Bản tự công bố Mẫu số 01 (`scripts/self_declaration_nd30.js`)**:
   - Tạo tệp HTML khổ A4 chuẩn thể thức Nghị định 30/2020/NĐ-CP cho **Bản tự công bố sản phẩm (Mẫu số 01 - Phụ lục I Nghị định 15/2018/NĐ-CP)**.
   - Sẵn sàng để mở trên trình duyệt và in hoặc xuất PDF nộp cơ quan quản lý nhà nước có thẩm quyền.

## Cấu trúc thư mục

- `scripts/label_atvstp_auditor.py`: Công cụ thẩm định nhãn, phân loại công bố và kiểm tra phiếu kiểm nghiệm (Python 3.12).
- `scripts/testing_criteria_planner.ts`: Công cụ lập kế hoạch chỉ tiêu kiểm nghiệm theo nhóm sản phẩm (Node.js TypeScript ESM).
- `scripts/self_declaration_nd30.js`: Công cụ kết xuất Bản tự công bố Mẫu số 01 chuẩn A4 NĐ 30/2020/NĐ-CP.
- `scripts/run_atvstp.sh` và `scripts/Invoke-AtvstpDossier.ps1`: Tập lệnh điều phối chạy trọn bộ quy trình trên Linux/macOS (Bash) và Windows (PowerShell).
- `references/`: Tài liệu tra cứu nhanh quy định ghi nhãn NĐ 43/2017 - NĐ 111/2021 và thủ tục Tự công bố NĐ 15/2018.
- `templates/`: Hồ sơ mẫu JSON (`sample-food-product.json`) và mẫu HTML A4 (`ban-tu-cong-bo-mau01-nd30.html`).

## Hướng dẫn sử dụng nhanh

### Chạy từng công cụ độc lập

```bash
# 1. Thẩm định nhãn và phân loại thủ tục công bố
python3 scripts/label_atvstp_auditor.py --input templates/sample-food-product.json

# 2. Lập kế hoạch chỉ tiêu kiểm nghiệm theo nhóm sản phẩm
node scripts/testing_criteria_planner.ts --input templates/sample-food-product.json

# 3. Xuất Bản tự công bố sản phẩm Mẫu số 01 (HTML A4)
node scripts/self_declaration_nd30.js --input templates/sample-food-product.json --output output/ban-tu-cong-bo.html
```

### Chạy trọn bộ quy trình

- Trên Windows (PowerShell):

```powershell
.\scripts\Invoke-AtvstpDossier.ps1 -InputPath templates\sample-food-product.json
```

- Trên Linux / macOS / Git Bash:

```bash
bash scripts/run_atvstp.sh templates/sample-food-product.json
```

## Giấy phép

Phát hành theo giấy phép MIT (VBC 2026). Xem chi tiết tại tệp [LICENSE](LICENSE).
