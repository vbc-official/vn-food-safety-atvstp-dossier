import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));

interface Criterion {
  group: "Vi sinh vật" | "Kim loại nặng" | "Độc tố vi nấm" | "Hóa lý / Chất lượng";
  name: string;
  unit: string;
  limit: string;
  regulation: string;
}

interface CategoryPlan {
  categoryCode: string;
  categoryName: string;
  notes: string;
  criteria: Criterion[];
}

interface ProductInput {
  product?: {
    name?: string;
    category?: string;
  };
}

const CRITERIA_BY_CATEGORY: Record<string, CategoryPlan> = {
  tra_thao_moc: {
    categoryCode: "tra_thao_moc",
    categoryName: "Trà thảo mộc, trà túi lọc và nguyên liệu thực vật khô",
    notes: "Ưu tiên kiểm tra chỉ tiêu vi sinh, nấm mốc, chì và độc tố vi nấm Aflatoxin / Ochratoxin.",
    criteria: [
      {
        group: "Vi sinh vật",
        name: "Tổng số vi sinh vật hiếu khí",
        unit: "CFU/g",
        limit: "<= 10^4",
        regulation: "QCVN 8-3:2012/BYT / TCVN tham chiếu",
      },
      {
        group: "Vi sinh vật",
        name: "Escherichia coli",
        unit: "CFU/g",
        limit: "<= 10^1",
        regulation: "QCVN 8-3:2012/BYT",
      },
      {
        group: "Vi sinh vật",
        name: "Tổng số bào tử nấm men, nấm mốc",
        unit: "CFU/g",
        limit: "<= 10^2",
        regulation: "QCVN 8-3:2012/BYT",
      },
      {
        group: "Kim loại nặng",
        name: "Chì (Pb)",
        unit: "mg/kg",
        limit: "<= 2.0",
        regulation: "QCVN 8-2:2011/BYT",
      },
      {
        group: "Độc tố vi nấm",
        name: "Aflatoxin tổng số (B1, B2, G1, G2)",
        unit: "µg/kg",
        limit: "<= 10",
        regulation: "QCVN 8-1:2011/BYT",
      },
      {
        group: "Hóa lý / Chất lượng",
        name: "Độ ẩm",
        unit: "%",
        limit: "<= 10.0",
        regulation: "Tiêu chuẩn cơ sở (TCCS)",
      },
    ],
  },
  do_uong_khong_con: {
    categoryCode: "do_uong_khong_con",
    categoryName: "Đồ uống không cồn, nước giải khát đóng chai",
    notes: "Áp dụng theo QCVN 6-2:2010/BYT kết hợp QCVN kim loại nặng và vi sinh.",
    criteria: [
      {
        group: "Vi sinh vật",
        name: "Tổng số vi sinh vật hiếu khí",
        unit: "CFU/ml",
        limit: "<= 100",
        regulation: "QCVN 6-2:2010/BYT",
      },
      {
        group: "Vi sinh vật",
        name: "Coliforms",
        unit: "CFU/ml",
        limit: "0",
        regulation: "QCVN 6-2:2010/BYT",
      },
      {
        group: "Vi sinh vật",
        name: "Escherichia coli",
        unit: "CFU/ml",
        limit: "0",
        regulation: "QCVN 6-2:2010/BYT",
      },
      {
        group: "Vi sinh vật",
        name: "Tổng số bào tử nấm men, nấm mốc",
        unit: "CFU/ml",
        limit: "<= 10",
        regulation: "QCVN 6-2:2010/BYT",
      },
      {
        group: "Kim loại nặng",
        name: "Chì (Pb)",
        unit: "mg/l",
        limit: "<= 0.05",
        regulation: "QCVN 6-2:2010/BYT",
      },
      {
        group: "Kim loại nặng",
        name: "Asen (As)",
        unit: "mg/l",
        limit: "<= 0.05",
        regulation: "QCVN 6-2:2010/BYT",
      },
    ],
  },
  banh_keo_ngu_coc: {
    categoryCode: "banh_keo_ngu_coc",
    categoryName: "Bánh kẹo, sản phẩm từ ngũ cốc, hạt dinh dưỡng",
    notes: "Chú trọng độc tố vi nấm từ nguyên liệu ngũ cốc/hạt và chỉ tiêu vi sinh.",
    criteria: [
      {
        group: "Vi sinh vật",
        name: "Tổng số vi sinh vật hiếu khí",
        unit: "CFU/g",
        limit: "<= 10^4",
        regulation: "QCVN 8-3:2012/BYT",
      },
      {
        group: "Vi sinh vật",
        name: "Escherichia coli",
        unit: "CFU/g",
        limit: "<= 10",
        regulation: "QCVN 8-3:2012/BYT",
      },
      {
        group: "Vi sinh vật",
        name: "Staphylococcus aureus",
        unit: "CFU/g",
        limit: "<= 10",
        regulation: "QCVN 8-3:2012/BYT",
      },
      {
        group: "Kim loại nặng",
        name: "Chì (Pb)",
        unit: "mg/kg",
        limit: "<= 0.5",
        regulation: "QCVN 8-2:2011/BYT",
      },
      {
        group: "Kim loại nặng",
        name: "Cadimi (Cd)",
        unit: "mg/kg",
        limit: "<= 0.2",
        regulation: "QCVN 8-2:2011/BYT",
      },
      {
        group: "Độc tố vi nấm",
        name: "Aflatoxin B1",
        unit: "µg/kg",
        limit: "<= 2.0",
        regulation: "QCVN 8-1:2011/BYT",
      },
    ],
  },
  thuc_pham_che_bien_dong_goi: {
    categoryCode: "thuc_pham_che_bien_dong_goi",
    categoryName: "Thực phẩm đã qua chế biến bao gói sẵn thông thường",
    notes: "Bộ chỉ tiêu an toàn thực phẩm nền tảng; cần bổ sung chỉ tiêu đặc thù theo thành phần nguyên liệu.",
    criteria: [
      {
        group: "Vi sinh vật",
        name: "Tổng số vi sinh vật hiếu khí",
        unit: "CFU/g",
        limit: "<= 10^4",
        regulation: "QCVN 8-3:2012/BYT",
      },
      {
        group: "Vi sinh vật",
        name: "Coliforms",
        unit: "CFU/g",
        limit: "<= 10^2",
        regulation: "QCVN 8-3:2012/BYT",
      },
      {
        group: "Vi sinh vật",
        name: "Salmonella",
        unit: "/25g",
        limit: "Không phát hiện",
        regulation: "QCVN 8-3:2012/BYT",
      },
      {
        group: "Kim loại nặng",
        name: "Chì (Pb)",
        unit: "mg/kg",
        limit: "<= 0.5",
        regulation: "QCVN 8-2:2011/BYT",
      },
      {
        group: "Kim loại nặng",
        name: "Thủy ngân (Hg)",
        unit: "mg/kg",
        limit: "<= 0.05",
        regulation: "QCVN 8-2:2011/BYT",
      },
      {
        group: "Độc tố vi nấm",
        name: "Aflatoxin tổng số",
        unit: "µg/kg",
        limit: "<= 4.0",
        regulation: "QCVN 8-1:2011/BYT",
      },
    ],
  },
};

function parseCliArgs(argv: string[]): { inputPath: string; category: string; asJson: boolean } {
  let inputPath = "";
  let category = "";
  let asJson = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--input" && i + 1 < argv.length) {
      inputPath = argv[i + 1];
      i += 1;
    } else if (arg === "--category" && i + 1 < argv.length) {
      category = argv[i + 1];
      i += 1;
    } else if (arg === "--json") {
      asJson = true;
    }
  }

  return { inputPath, category, asJson };
}

function main(): void {
  const { inputPath, category, asJson } = parseCliArgs(process.argv.slice(2));
  let resolvedCategory = category.trim().toLowerCase();
  let productName = "";

  if (inputPath) {
    const absPath = resolve(process.cwd(), inputPath);
    const raw = readFileSync(absPath, "utf8");
    const parsed = JSON.parse(raw) as ProductInput;
    productName = parsed.product?.name ?? "";
    if (!resolvedCategory) {
      resolvedCategory = (parsed.product?.category ?? "").trim().toLowerCase();
    }
  }

  const fallbackKey = "thuc_pham_che_bien_dong_goi";
  const plan = CRITERIA_BY_CATEGORY[resolvedCategory] ?? CRITERIA_BY_CATEGORY[fallbackKey];
  const isFallback = !CRITERIA_BY_CATEGORY[resolvedCategory];

  const output = {
    scriptDir: SCRIPT_DIR,
    productName,
    requestedCategory: resolvedCategory || fallbackKey,
    usedFallback: isFallback,
    plan,
  };

  if (asJson) {
    console.log(JSON.stringify(output, null, 2));
    return;
  }

  console.log("=== KẾ HOẠCH CHỈ TIÊU KIỂM NGHIỆM AN TOÀN THỰC PHẨM ===");
  if (productName) {
    console.log(`Sản phẩm     : ${productName}`);
  }
  console.log(`Nhóm sản phẩm: ${plan.categoryName} (${plan.categoryCode})`);
  if (isFallback && resolvedCategory) {
    console.log(`Lưu ý        : Nhóm '${resolvedCategory}' sử dụng bộ chỉ tiêu mặc định.`);
  }
  console.log(`Ghi chú      : ${plan.notes}`);
  console.log("");
  console.log("Danh mục chỉ tiêu đề xuất:");
  plan.criteria.forEach((item, index) => {
    console.log(
      `  ${index + 1}. [${item.group}] ${item.name} | Giới hạn: ${item.limit} ${item.unit} | ${item.regulation}`,
    );
  });
}

main();
