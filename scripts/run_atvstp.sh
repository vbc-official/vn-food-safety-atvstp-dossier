#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

INPUT_FILE="${1:-${REPO_ROOT}/templates/sample-food-product.json}"
OUTPUT_HTML="${2:-${REPO_ROOT}/output/ban-tu-cong-bo-mau01.html}"

PYTHON_BIN="python3"
if ! command -v "${PYTHON_BIN}" >/dev/null 2>&1; then
  PYTHON_BIN="python"
fi

echo "[1/3] Thẩm định nhãn & phân loại hồ sơ (NĐ 15/2018 & NĐ 43/2017 - NĐ 111/2021)..."
"${PYTHON_BIN}" "${SCRIPT_DIR}/label_atvstp_auditor.py" --input "${INPUT_FILE}"

echo ""
echo "[2/3] Lập kế hoạch chỉ tiêu kiểm nghiệm (QCVN)..."
node "${SCRIPT_DIR}/testing_criteria_planner.ts" --input "${INPUT_FILE}"

echo ""
echo "[3/3] Kết xuất Bản tự công bố sản phẩm Mẫu số 01 (HTML A4 NĐ 30/2020)..."
node "${SCRIPT_DIR}/self_declaration_nd30.js" --input "${INPUT_FILE}" --output "${OUTPUT_HTML}"
