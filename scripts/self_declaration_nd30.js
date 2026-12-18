import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function parseDateParts(isoDate) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || "").trim());
  if (!match) {
    return { day: "...", month: "...", year: "..." };
  }
  return {
    year: match[1],
    month: match[2],
    day: match[3],
  };
}

function renderMau01Html(data) {
  const company = data.company || {};
  const product = data.product || {};
  const label = data.label || {};
  const labTest = data.lab_test || {};
  const criteria = Array.isArray(labTest.tested_criteria) ? labTest.tested_criteria : [];

  const declDate = parseDateParts(product.declaration_date);
  const declLocation = product.declaration_location || "Hà Nội";
  const declNumber = product.declaration_number || "01/TCB/2026";
  const isoNote = labTest.iso_17025_accredited ? " (đạt chuẩn ISO/IEC 17025)" : "";

  const rowsHtml = criteria
    .map((item, idx) => {
      return `        <tr>
          <td class="center">${idx + 1}</td>
          <td>${escapeHtml(item.name)}</td>
          <td class="center">${escapeHtml(item.unit)}</td>
          <td class="center">${escapeHtml(item.limit)}</td>
          <td>${escapeHtml(item.regulation)}</td>
        </tr>`;
    })
    .join("\n");

  const producerLine =
    product.origin_type === "nhap_khau" && label.importer_info
      ? `${label.responsible_entity || company.name} | Đơn vị nhập khẩu: ${label.importer_info} (Xuất xứ: ${product.origin_country || "Nước ngoài"})`
      : `${company.name || ""} - ${company.address || ""} (Xuất xứ: ${product.origin_country || "Việt Nam"})`;

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Bản tự công bố sản phẩm - ${escapeHtml(product.name || "Mẫu số 01")}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 20mm 15mm 20mm 30mm;
    }
    * { box-sizing: border-box; }
    body {
      font-family: "Times New Roman", Times, serif;
      font-size: 13pt;
      line-height: 1.45;
      color: #000000;
      margin: 0;
      padding: 0;
      background: #f3f4f6;
    }
    .page {
      width: 210mm;
      min-height: 297mm;
      margin: 12px auto;
      padding: 20mm 15mm 20mm 30mm;
      background: #ffffff;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12);
    }
    @media print {
      body { background: #ffffff; }
      .page { margin: 0; padding: 0; box-shadow: none; width: auto; min-height: auto; }
    }
    .header-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 14pt;
    }
    .header-left { width: 44%; text-align: center; font-size: 12pt; }
    .header-left .org-name { font-weight: bold; text-transform: uppercase; }
    .header-left .doc-num { margin-top: 4pt; }
    .header-right { width: 54%; text-align: center; }
    .quoc-hieu { font-size: 12.5pt; font-weight: bold; text-transform: uppercase; }
    .tieu-ngu { font-size: 13pt; font-weight: bold; }
    .underline-bar { width: 140px; height: 1px; background: #000000; margin: 3pt auto 0 auto; }
    .form-ref { text-align: right; font-style: italic; font-size: 11pt; margin-bottom: 8pt; }
    h1.title { text-align: center; font-size: 14pt; font-weight: bold; text-transform: uppercase; margin: 10pt 0 4pt 0; }
    .subtitle { text-align: center; font-weight: bold; margin-bottom: 12pt; }
    h2.section { font-size: 13pt; font-weight: bold; margin: 10pt 0 4pt 0; }
    p { margin: 4pt 0; text-align: justify; }
    .indent { text-indent: 10mm; }
    table { width: 100%; border-collapse: collapse; margin: 8pt 0 10pt 0; font-size: 12pt; }
    th, td { border: 1px solid #000000; padding: 5pt 6pt; vertical-align: top; }
    th { text-align: center; font-weight: bold; }
    .center { text-align: center; }
    .sign-block { display: flex; justify-content: flex-end; margin-top: 16pt; }
    .sign-box { width: 52%; text-align: center; }
    .sign-date { font-style: italic; margin-bottom: 4pt; }
    .sign-title { font-weight: bold; text-transform: uppercase; }
    .sign-note { font-style: italic; font-size: 11.5pt; margin-bottom: 48pt; }
    .sign-name { font-weight: bold; }
  </style>
</head>
<body>
  <div class="page">
    <div class="form-ref">Mẫu số 01 (Ban hành kèm theo Nghị định số 15/2018/NĐ-CP)</div>
    <div class="header-top">
      <div class="header-left">
        <div class="org-name">${escapeHtml(company.name)}</div>
        <div class="doc-num">Số: ${escapeHtml(declNumber)}</div>
        <div class="underline-bar" style="width: 90px;"></div>
      </div>
      <div class="header-right">
        <div class="quoc-hieu">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
        <div class="tieu-ngu">Độc lập - Tự do - Hạnh phúc</div>
        <div class="underline-bar"></div>
      </div>
    </div>

    <h1 class="title">BẢN TỰ CÔNG BỐ SẢN PHẨM</h1>
    <div class="subtitle">Số: ${escapeHtml(declNumber)}</div>

    <h2 class="section">I. Thông tin về tổ chức, cá nhân tự công bố sản phẩm</h2>
    <p>Tên tổ chức, cá nhân: <strong>${escapeHtml(company.name)}</strong></p>
    <p>Địa chỉ: ${escapeHtml(company.address)}</p>
    <p>Điện thoại: ${escapeHtml(company.phone)} &nbsp;&nbsp;&nbsp;&nbsp; E-mail: ${escapeHtml(company.email)}</p>
    <p>Mã số doanh nghiệp: ${escapeHtml(company.tax_code)}</p>

    <h2 class="section">II. Thông tin về sản phẩm</h2>
    <p>1. Tên sản phẩm: <strong>${escapeHtml(product.name)}</strong></p>
    <p>2. Thành phần: ${escapeHtml(label.ingredients)}</p>
    <p>3. Thời hạn sử dụng sản phẩm: ${escapeHtml(product.shelf_life)}</p>
    <p>4. Quy cách đóng gói và chất liệu bao bì: ${escapeHtml(product.packaging)}; Khối lượng tịnh: ${escapeHtml(label.net_weight)}.</p>
    <p>5. Tên và địa chỉ cơ sở sản xuất sản phẩm: ${escapeHtml(producerLine)}.</p>

    <h2 class="section">III. Mẫu nhãn sản phẩm</h2>
    <p class="indent">(Đính kèm mẫu nhãn sản phẩm hoặc mẫu nhãn sản phẩm dự kiến theo đúng quy định của Nghị định 43/2017/NĐ-CP và Nghị định 111/2021/NĐ-CP).</p>

    <h2 class="section">IV. Yêu cầu về an toàn thực phẩm</h2>
    <p class="indent">Tổ chức, cá nhân sản xuất, kinh doanh thực phẩm đạt yêu cầu về an toàn thực phẩm theo các quy chuẩn, tiêu chuẩn kỹ thuật quốc gia sau:</p>
    <table>
      <thead>
        <tr>
          <th style="width: 8%;">STT</th>
          <th style="width: 34%;">Tên chỉ tiêu</th>
          <th style="width: 14%;">Đơn vị tính</th>
          <th style="width: 18%;">Mức tối đa / Giới hạn</th>
          <th style="width: 26%;">Quy chuẩn / Văn bản áp dụng</th>
        </tr>
      </thead>
      <tbody>
${rowsHtml}
      </tbody>
    </table>
    <p><em>Căn cứ Phiếu kết quả kiểm nghiệm số ${escapeHtml(labTest.report_number)} ngày ${escapeHtml(labTest.test_report_date)} do ${escapeHtml(labTest.lab_name)}${escapeHtml(isoNote)} cấp.</em></p>

    <p class="indent">Chúng tôi xin cam kết thực hiện đầy đủ các quy định của pháp luật về an toàn thực phẩm và hoàn toàn chịu trách nhiệm về tính pháp lý của hồ sơ công bố và chất lượng, an toàn thực phẩm đối với sản phẩm đã công bố./.</p>

    <div class="sign-block">
      <div class="sign-box">
        <div class="sign-date">${escapeHtml(declLocation)}, ngày ${escapeHtml(declDate.day)} tháng ${escapeHtml(declDate.month)} năm ${escapeHtml(declDate.year)}</div>
        <div class="sign-title">ĐẠI DIỆN TỔ CHỨC, CÁ NHÂN</div>
        <div class="sign-note">(Ký tên, đóng dấu)</div>
        <div class="sign-name">${escapeHtml(company.representative)}</div>
      </div>
    </div>
  </div>
</body>
</html>
`;
}

function parseCliArgs(argv) {
  let inputPath = "";
  let outputPath = "";

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--input" && i + 1 < argv.length) {
      inputPath = argv[i + 1];
      i += 1;
    } else if (arg === "--output" && i + 1 < argv.length) {
      outputPath = argv[i + 1];
      i += 1;
    }
  }

  return { inputPath, outputPath };
}

function main() {
  const { inputPath, outputPath } = parseCliArgs(process.argv.slice(2));
  if (!inputPath) {
    console.error("Lỗi: Cần truyền tham số --input <duong-dan-tep-json>.");
    process.exit(1);
  }

  const absInput = resolve(process.cwd(), inputPath);
  const raw = readFileSync(absInput, "utf8");
  const data = JSON.parse(raw);
  const html = renderMau01Html(data);

  if (outputPath) {
    const absOutput = resolve(process.cwd(), outputPath);
    mkdirSync(dirname(absOutput), { recursive: true });
    writeFileSync(absOutput, html, "utf8");
    console.log(`Đã xuất Bản tự công bố Mẫu số 01 (NĐ 30/2020 HTML A4) tại: ${absOutput}`);
  } else {
    process.stdout.write(html);
  }
}

main();
