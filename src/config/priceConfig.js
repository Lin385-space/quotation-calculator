// 价格配置数据 - 基于报价软件.docx
export const PROCESS_CONFIG = {
  干压黄: {
    name: '干压黄',
    gradients: [
      { name: '特小', minWeight: 10, maxWeight: 100, coefficient: 0.00004, basePrice: 9000 },
      { name: '小', minWeight: 100, maxWeight: 200, coefficient: 0.00003, basePrice: 8000 },
      { name: '中', minWeight: 200, maxWeight: 300, coefficient: 0.000025, basePrice: 7500 },
      { name: '大', minWeight: 300, maxWeight: 400, coefficient: 0.000023, basePrice: 7300 },
      { name: '特大', minWeight: 400, maxWeight: Infinity, coefficient: 0.00002, basePrice: 7000 },
    ],
    premium: 2000, // 精品干压加价
    otherProcess: {
      切边: 0.2,
      防水: 500,
    },
  },
  干压白: {
    name: '干压白',
    gradients: [
      { name: '特小', minWeight: 10, maxWeight: 50, coefficient: 0.00004, basePrice: 17000 },
      { name: '小', minWeight: 50, maxWeight: 100, coefficient: 0.00003, basePrice: 16000 },
      { name: '中', minWeight: 100, maxWeight: 200, coefficient: 0.000025, basePrice: 15000 },
      { name: '大', minWeight: 200, maxWeight: 300, coefficient: 0.000025, basePrice: 14000 },
      { name: '特大', minWeight: 300, maxWeight: Infinity, coefficient: 0.000025, basePrice: 13000 },
    ],
    premium: 5000,
    otherProcess: {
      切边: 0.2,
      防水: 500,
    },
  },
  干压黑: {
    name: '干压黑',
    gradients: [
      { name: '特小', minWeight: 10, maxWeight: 50, coefficient: 0.00004, basePrice: 17000 },
      { name: '小', minWeight: 50, maxWeight: 100, coefficient: 0.00003, basePrice: 16000 },
      { name: '中', minWeight: 100, maxWeight: 200, coefficient: 0.000025, basePrice: 15000 },
      { name: '大', minWeight: 200, maxWeight: 300, coefficient: 0.000025, basePrice: 14000 },
      { name: '特大', minWeight: 300, maxWeight: Infinity, coefficient: 0.000025, basePrice: 13000 },
    ],
    premium: 15000,
    otherProcess: {
      切边: 0.2,
      防水: 500,
    },
  },
  白色湿压: {
    name: '白色湿压',
    gradients: [
      { name: '特小', minWeight: 0, maxWeight: 10, coefficient: 0.00004, basePrice: 60000 },
      { name: '小', minWeight: 10, maxWeight: 50, coefficient: 0.00003, basePrice: 50000 },
      { name: '中', minWeight: 50, maxWeight: 100, coefficient: 0.000025, basePrice: 48000 },
      { name: '大', minWeight: 100, maxWeight: 200, coefficient: 0.000025, basePrice: 45000 },
      { name: '特大', minWeight: 200, maxWeight: Infinity, coefficient: 0.000025, basePrice: 40000 },
    ],
    premium: 0,
    otherProcess: {
      横切: 0.25,
      V槽: 0.2,
      复合: 0.4,
      印刷: 0.2,
      冲孔: 0.2,
    },
  },
  牛皮纸湿压: {
    name: '牛皮纸湿压',
    gradients: [
      { name: '特小', minWeight: 0, maxWeight: 10, coefficient: 0.00004, basePrice: 60000 },
      { name: '小', minWeight: 10, maxWeight: 50, coefficient: 0.00003, basePrice: 50000 },
      { name: '中', minWeight: 50, maxWeight: 100, coefficient: 0.000025, basePrice: 48000 },
      { name: '大', minWeight: 100, maxWeight: 200, coefficient: 0.000025, basePrice: 45000 },
      { name: '特大', minWeight: 200, maxWeight: Infinity, coefficient: 0.000025, basePrice: 40000 },
    ],
    premium: 0,
    otherProcess: {
      横切: 0.25,
      V槽: 0.2,
      复合: 0.4,
      印刷: 0.2,
      冲孔: 0.2,
    },
  },
  竹浆本色湿压: {
    name: '竹浆本色湿压',
    gradients: [
      { name: '特小', minWeight: 0, maxWeight: 10, coefficient: 0.00004, basePrice: 60000 },
      { name: '小', minWeight: 10, maxWeight: 50, coefficient: 0.00003, basePrice: 50000 },
      { name: '中', minWeight: 50, maxWeight: 100, coefficient: 0.000025, basePrice: 48000 },
      { name: '大', minWeight: 100, maxWeight: 200, coefficient: 0.000025, basePrice: 45000 },
      { name: '特大', minWeight: 200, maxWeight: Infinity, coefficient: 0.000025, basePrice: 40000 },
    ],
    premium: 5000,
    otherProcess: {
      横切: 0.25,
      V槽: 0.2,
      复合: 0.4,
      印刷: 0.2,
      冲孔: 0.2,
    },
  },
  黑色湿压: {
    name: '黑色湿压',
    gradients: [
      { name: '特小', minWeight: 0, maxWeight: 10, coefficient: 0.00004, basePrice: 60000 },
      { name: '小', minWeight: 10, maxWeight: 50, coefficient: 0.00003, basePrice: 50000 },
      { name: '中', minWeight: 50, maxWeight: 100, coefficient: 0.000025, basePrice: 48000 },
      { name: '大', minWeight: 100, maxWeight: 200, coefficient: 0.000025, basePrice: 45000 },
      { name: '特大', minWeight: 200, maxWeight: Infinity, coefficient: 0.000025, basePrice: 40000 },
    ],
    premium: 15000,
    otherProcess: {
      横切: 0.25,
      V槽: 0.2,
      复合: 0.4,
      印刷: 0.2,
      冲孔: 0.2,
    },
  },
  彩色湿压: {
    name: '彩色湿压',
    gradients: [
      { name: '特小', minWeight: 0, maxWeight: 10, coefficient: 0.00004, basePrice: 60000 },
      { name: '小', minWeight: 10, maxWeight: 50, coefficient: 0.00003, basePrice: 50000 },
      { name: '中', minWeight: 50, maxWeight: 100, coefficient: 0.000025, basePrice: 48000 },
      { name: '大', minWeight: 100, maxWeight: 200, coefficient: 0.000025, basePrice: 45000 },
      { name: '特大', minWeight: 200, maxWeight: Infinity, coefficient: 0.000025, basePrice: 40000 },
    ],
    premium: 25000,
    otherProcess: {
      横切: 0.25,
      V槽: 0.2,
      复合: 0.4,
      印刷: 0.2,
      冲孔: 0.2,
    },
  },
};

// 模具配置 - 基于Excel数据
export const MOLD_CONFIG = {
  干压模: {
    abs: {
      lengthAllowance: 78, // 长度留余
      widthAllowance: 50, // 宽度留余
      heightAllowance: 20, // 高度留余
      density: 1.05, // ABS密度 g/cm³
      unitPrice: 20, // 单价 元/kg
    },
    castAluminum: { // 铸造铝
      lengthAllowance: 40,
      widthAllowance: 40,
      heightAllowance: 15,
      density: 2.7,
      unitPrice: 28,
    },
    profileAluminum: { // 型材铝
      lengthAllowance: 40,
      widthAllowance: 40,
      heightAllowance: 15,
      density: 2.7,
      unitPrice: 28,
    },
    template: {
      density: 7.85, // 模板钢密度
      unitPrice: 28,
    },
    processing: {
      absorbMold: { time: 34.64, unitPrice: 40 }, // 吸浆模
      hotPressMold: { time: 23.33, unitPrice: 50 }, // 热压模
    },
    labor: {
      netWrap: { time: 51.96, unitPrice: 30 }, // 包网
      drilling: { time: 27.71, unitPrice: 30 }, // 打孔
      assembly: 600, // 装配/试模/泡沫/字牌
      design: 400, // 设计费用
      shipping: 100, // 运费
      others: 200, // 其他
    },
    minPrice: 8000, // 最低价
    profit: 0.05, // 利润率
  },
  湿压模: {
    abs: {
      lengthAllowance: 60,
      widthAllowance: 60,
      heightAllowance: 20,
      density: 1.05,
      unitPrice: 17,
    },
    castAluminum: {
      lengthAllowance: 60,
      widthAllowance: 60,
      heightAllowance: 20,
      density: 2.7,
      unitPrice: 27,
    },
    profileAluminum: {
      lengthAllowance: 60,
      widthAllowance: 60,
      heightAllowance: 20,
      density: 2.7,
      unitPrice: 27,
    },
    template: {
      density: 7.85,
      unitPrice: 27,
    },
    processing: {
      absorbMold: { time: 14, unitPrice: 40 },
      hotPressMold: { time: 21.6, unitPrice: 60 },
      polish: 1100, // 光模省模/镀陶瓷
    },
    labor: {
      netWrap: { time: 21, unitPrice: 55 },
      drilling: { time: 11.2, unitPrice: 65 },
      assembly: 400,
      design: 500,
      shipping: 100,
      management: 500,
      others: 1000, // 刀模 木刀模和定位块
    },
    minPrice: 0,
    profit: 0,
  },
};

// 高度折扣配置
export const HEIGHT_DISCOUNT = {
  threshold1: 100,
  discount1: 0.9,
  threshold2: 120,
  discount2: 0.8,
};

// 税率
export const TAX_RATE = 0.13;
