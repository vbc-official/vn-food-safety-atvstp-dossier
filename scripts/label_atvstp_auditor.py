#!/usr/bin/env python3
"""Công cụ thẩm định nhãn thực phẩm (NĐ 43/2017 - NĐ 111/2021),
phân loại thủ tục công bố (NĐ 15/2018/NĐ-CP) và kiểm tra hiệu lực
phiếu kết quả kiểm nghiệm ISO/IEC 17025.
"""

from __future__ import annotations

import argparse
import calendar
import json
import sys
from datetime import date, datetime
from pathlib import Path
from typing import Any

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8")

MANDATORY_LABEL_FIELDS: list[tuple[str, str]] = [
    ("product_name", "Tên hàng hóa"),
    ("responsible_entity", "Tên và địa chỉ tổ chức, cá nhân chịu trách nhiệm"),
    ("origin", "Xuất xứ hàng hóa"),
    ("net_weight", "Định lượng"),
    ("manufacture_date", "Ngày sản xuất (NSX)"),
    ("expiry_date", "Hạn sử dụng (HSD)"),
    ("ingredients", "Thành phần hoặc thành phần định lượng"),
    ("warnings", "Thông tin cảnh báo"),
    ("usage_instructions", "Hướng dẫn sử dụng"),
    ("storage_instructions", "Hướng dẫn bảo quản"),
]

REGISTRATION_CATEGORIES: dict[str, str] = {
    "thuc_pham_bao_ve_suc_khoe": "Thực phẩm bảo vệ sức khỏe",
    "thuc_pham_dinh_duong_y_hoc": "Thực phẩm dinh dưỡng y học",
    "thuc_pham_cho_che_do_an_dac_biet": "Thực phẩm dùng cho chế độ ăn đặc biệt",
    "dinh_duong_tre_duoi_36_thang": "Sản phẩm dinh dưỡng dùng cho trẻ đến 36 tháng tuổi",
}


def add_months(source_date: date, months: int) -> date:
    """Cộng số tháng dương lịch vào một ngày cụ thể."""
    month = source_date.month - 1 + months
    year = source_date.year + month // 12
    month = month % 12 + 1
    day = min(source_date.day, calendar.monthrange(year, month)[1])
    return date(year, month, day)


def classify_declaration(product: dict[str, Any]) -> dict[str, str]:
    """Phân loại thủ tục Tự công bố hay Đăng ký bản công bố theo NĐ 15/2018/NĐ-CP."""
    category = str(product.get("category", "")).strip().lower()
    has_new_additive = bool(product.get("has_new_additive_or_non_listed", False))

    if category in REGISTRATION_CATEGORIES:
        return {
            "procedure": "Đăng ký bản công bố sản phẩm",
            "legal_basis": "Điều 6 Nghị định 15/2018/NĐ-CP",
            "reason": (
                f"Nhóm sản phẩm '{REGISTRATION_CATEGORIES[category]}' thuộc diện bắt buộc "
                "đăng ký bản công bố sản phẩm trước khi lưu thông."
            ),
        }

    if has_new_additive:
        return {
            "procedure": "Đăng ký bản công bố sản phẩm",
            "legal_basis": "Khoản 3 Điều 6 Nghị định 15/2018/NĐ-CP",
            "reason": (
                "Phụ gia thực phẩm hỗn hợp có công dụng mới hoặc không thuộc danh mục "
                "được phép sử dụng theo quy định của Bộ Y tế."
            ),
        }

    return {
        "procedure": "Tự công bố sản phẩm",
        "legal_basis": "Điều 4 và Điều 5 Nghị định 15/2018/NĐ-CP",
        "reason": (
            "Thực phẩm đã qua chế biến bao gói sẵn / phụ gia thông thường thuộc diện "
            "Tự công bố sản phẩm (Mẫu số 01 Phụ lục I)."
        ),
    }


def audit_label_fields(product: dict[str, Any], label: dict[str, Any]) -> dict[str, Any]:
    """Kiểm tra đầy đủ các nội dung bắt buộc trên nhãn theo NĐ 43/2017 & NĐ 111/2021."""
    missing: list[dict[str, str]] = []
    present: list[str] = []

    for key, title in MANDATORY_LABEL_FIELDS:
        value = str(label.get(key, "")).strip()
        if not value:
            missing.append({"field": key, "title": title})
        else:
            present.append(key)

    origin_type = str(product.get("origin_type", "trong_nuoc")).strip().lower()
    if origin_type == "nhap_khau":
        importer_info = str(label.get("importer_info", "")).strip()
        if not importer_info:
            missing.append(
                {
                    "field": "importer_info",
                    "title": "Tên và địa chỉ tổ chức, cá nhân nhập khẩu (nhãn phụ tiếng Việt)",
                }
            )
        else:
            present.append("importer_info")

    return {
        "passed": len(missing) == 0,
        "checked_count": len(present) + len(missing),
        "present_count": len(present),
        "missing_fields": missing,
    }


def audit_lab_test(lab_test: dict[str, Any], audit_date: date) -> dict[str, Any]:
    """Kiểm tra hiệu lực phiếu kết quả kiểm nghiệm (<= 12 tháng & ISO/IEC 17025)."""
    issues: list[str] = []
    report_number = str(lab_test.get("report_number", "")).strip()
    report_date_str = str(lab_test.get("test_report_date", "")).strip()
    iso_accredited = bool(lab_test.get("iso_17025_accredited", False))

    if not report_number:
        issues.append("Thiếu số phiếu kết quả kiểm nghiệm.")

    if not iso_accredited:
        issues.append(
            "Phòng kiểm nghiệm chưa xác nhận đạt chuẩn ISO/IEC 17025 hoặc chưa được chỉ định."
        )

    days_elapsed: int | None = None
    expiry_date_str: str | None = None
    within_12_months = False

    if not report_date_str:
        issues.append("Thiếu ngày cấp phiếu kết quả kiểm nghiệm (test_report_date).")
    else:
        try:
            report_date = datetime.strptime(report_date_str, "%Y-%m-%d").date()
            expiry_date = add_months(report_date, 12)
            expiry_date_str = expiry_date.isoformat()
            days_elapsed = (audit_date - report_date).days
            if days_elapsed < 0:
                issues.append(
                    f"Ngày cấp phiếu kiểm nghiệm ({report_date_str}) lớn hơn ngày thẩm định ({audit_date.isoformat()})."
                )
            elif audit_date <= expiry_date:
                within_12_months = True
            else:
                issues.append(
                    f"Phiếu kiểm nghiệm đã quá thời hạn 12 tháng (cấp ngày {report_date_str}, hết hạn {expiry_date_str})."
                )
        except ValueError:
            issues.append(
                f"Định dạng ngày cấp phiếu không hợp lệ: '{report_date_str}' (cần YYYY-MM-DD)."
            )

    return {
        "passed": len(issues) == 0,
        "report_number": report_number,
        "test_report_date": report_date_str,
        "valid_until": expiry_date_str,
        "audit_date": audit_date.isoformat(),
        "days_elapsed": days_elapsed,
        "within_12_months": within_12_months,
        "iso_17025_accredited": iso_accredited,
        "issues": issues,
    }


def run_audit(payload: dict[str, Any], audit_date: date) -> dict[str, Any]:
    """Chạy toàn bộ quy trình thẩm định hồ sơ sản phẩm."""
    product = payload.get("product", {})
    label = payload.get("label", {})
    lab_test = payload.get("lab_test", {})

    classification = classify_declaration(product)
    label_result = audit_label_fields(product, label)
    lab_result = audit_lab_test(lab_test, audit_date)

    overall_passed = label_result["passed"] and lab_result["passed"]

    return {
        "product_name": product.get("name", ""),
        "company_name": payload.get("company", {}).get("name", ""),
        "overall_status": "ĐẠT" if overall_passed else "KHÔNG ĐẠT",
        "overall_passed": overall_passed,
        "classification": classification,
        "label_audit": label_result,
        "lab_test_audit": lab_result,
    }


def print_text_report(result: dict[str, Any]) -> None:
    """In báo cáo thẩm định dạng văn bản tiếng Việt dễ đọc."""
    print("=== BÁO CÁO THẨM ĐỊNH NHÃN & HỒ SƠ ATVSTP ===")
    print(f"Doanh nghiệp : {result['company_name']}")
    print(f"Sản phẩm     : {result['product_name']}")
    print(f"Kết luận     : {result['overall_status']}")
    print()

    cls = result["classification"]
    print("1. Phân loại thủ tục công bố (Nghị định 15/2018/NĐ-CP):")
    print(f"   - Thủ tục  : {cls['procedure']}")
    print(f"   - Căn cứ   : {cls['legal_basis']}")
    print(f"   - Giải thích: {cls['reason']}")
    print()

    lbl = result["label_audit"]
    lbl_status = "ĐẠT" if lbl["passed"] else "THIẾU THÔNG TIN"
    print(f"2. Thẩm định nội dung nhãn bắt buộc (NĐ 43/2017 & NĐ 111/2021): {lbl_status}")
    print(f"   - Đã kiểm tra: {lbl['present_count']}/{lbl['checked_count']} trường bắt buộc")
    if lbl["missing_fields"]:
        for item in lbl["missing_fields"]:
            print(f"   - [THIẾU] {item['title']} ({item['field']})")
    print()

    lab = result["lab_test_audit"]
    lab_status = "HỢP LỆ" if lab["passed"] else "KHÔNG HỢP LỆ"
    print(f"3. Kiểm tra phiếu kết quả kiểm nghiệm (ISO/IEC 17025): {lab_status}")
    print(f"   - Số phiếu       : {lab['report_number'] or '(Chưa có)'}")
    print(f"   - Ngày cấp       : {lab['test_report_date'] or '(Chưa có)'}")
    print(f"   - Hiệu lực đến   : {lab['valid_until'] or '(Không xác định)'}")
    print(f"   - Ngày thẩm định : {lab['audit_date']}")
    print(f"   - Chuẩn ISO 17025: {'Có' if lab['iso_17025_accredited'] else 'Không'}")
    if lab["issues"]:
        for issue in lab["issues"]:
            print(f"   - [LỖI] {issue}")


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Thẩm định nhãn thực phẩm (NĐ 43/2017 - NĐ 111/2021) và hồ sơ NĐ 15/2018."
    )
    parser.add_argument(
        "--input",
        required=True,
        help="Đường dẫn tới tệp JSON mô tả sản phẩm.",
    )
    parser.add_argument(
        "--audit-date",
        default="",
        help="Ngày đối chiếu hiệu lực phiếu kiểm nghiệm (YYYY-MM-DD). Mặc định là hôm nay.",
    )
    parser.add_argument(
        "--json",
        action="store_true",
        help="Xuất kết quả dưới dạng JSON.",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    input_path = Path(args.input)
    if not input_path.is_file():
        print(f"Lỗi: Không tìm thấy tệp đầu vào '{input_path}'.", file=sys.stderr)
        return 1

    try:
        payload = json.loads(input_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        print(f"Lỗi: Tệp JSON không hợp lệ ({exc}).", file=sys.stderr)
        return 1

    if args.audit_date:
        try:
            audit_date = datetime.strptime(args.audit_date, "%Y-%m-%d").date()
        except ValueError:
            print("Lỗi: --audit-date phải có định dạng YYYY-MM-DD.", file=sys.stderr)
            return 1
    else:
        audit_date = date.today()

    result = run_audit(payload, audit_date)

    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        print_text_report(result)

    return 0 if result["overall_passed"] else 2


if __name__ == "__main__":
    raise SystemExit(main())
