import { PROCESS_CONFIG, MOLD_CONFIG, HEIGHT_DISCOUNT, TAX_RATE } from '../config/priceConfig';

// 计算产品面积 (mm²)
export const calculateArea = (length, width, height) => {
  const baseArea = length * width;
  const sideArea = 2 * (length + width) * height * 0.5;
  return baseArea + sideArea;
};

// 计算克重 (克)
export const calculateWeight = (area, processType) => {
  const config = PROCESS_CONFIG[processType];
  if (!config) return 0;
  
  // 获取第一个梯度的系数作为默认计算系数
  const coefficient = config.gradients[0].coefficient;
  return area * coefficient;
};

// 根据克重获取对应的梯度
export const getGradient = (weight, processType) => {
  const config = PROCESS_CONFIG[processType];
  if (!config) return null;
  
  return config.gradients.find(g => weight >= g.minWeight && weight < g.maxWeight) 
    || config.gradients[config.gradients.length - 1];
};

// 计算产品单价 (元/个)
export const calculateProductPrice = (length, width, height, processType, options = {}) => {
  const { isPremium, otherProcesses = [] } = options;
  const config = PROCESS_CONFIG[processType];
  if (!config) return 0;

  const area = calculateArea(length, width, height);
  const weight = calculateWeight(area, processType);
  const gradient = getGradient(weight, processType);
  
  if (!gradient) return 0;

  let unitPrice = gradient.basePrice / 1000; // 转换为元/个

  // 精品干压加价
  if (isPremium && config.premium > 0) {
    unitPrice += config.premium / 1000;
  }

  // 其他工艺加价
  otherProcesses.forEach(process => {
    if (config.otherProcess[process]) {
      unitPrice += config.otherProcess[process];
    }
  });

  return {
    unitPrice,
    weight,
    gradient: gradient.name,
    area,
    isPremium,
    premium: isPremium ? config.premium : 0,
    otherProcessTotal: otherProcesses.reduce((sum, p) => sum + (config.otherProcess[p] || 0), 0),
  };
};

// 计算模具成本
export const calculateMoldCost = (length, width, height, moldType, aluminumType = 'cast', cavityCounts = {}) => {
  const config = MOLD_CONFIG[moldType];
  if (!config) return 0;

  const moldHeight = height;
  let heightDiscount = 1;
  if (moldHeight >= HEIGHT_DISCOUNT.threshold2) {
    heightDiscount = HEIGHT_DISCOUNT.discount2;
  } else if (moldHeight >= HEIGHT_DISCOUNT.threshold1) {
    heightDiscount = HEIGHT_DISCOUNT.discount1;
  }

  const { waterCavityCount = 1, hotPressCavityCount = 1, hotPressSetCount = 1 } = cavityCounts;

  // 计算ABS材料
  const absLength = length + config.abs.lengthAllowance;
  const absWidth = width + config.abs.widthAllowance;
  const absHeight = height + config.abs.heightAllowance;
  const absVolume = (absLength * absWidth * absHeight) / 1000; // cm³
  const absWeight = absVolume * config.abs.density;
  const absCost = absWeight * config.abs.unitPrice * waterCavityCount;

  // 计算铝材 (热压)
  const aluminumConfig = aluminumType === 'cast' ? config.castAluminum : config.profileAluminum;
  const alumLength = length + aluminumConfig.lengthAllowance;
  const alumWidth = width + aluminumConfig.widthAllowance;
  const alumHeight = height + aluminumConfig.heightAllowance;
  const alumVolume = (alumLength * alumWidth * alumHeight) / 1000;
  const alumWeight = alumVolume * aluminumConfig.density;
  const alumCost = alumWeight * aluminumConfig.unitPrice * hotPressCavityCount;

  // 计算模板尺寸
  const hotPressTemplateLength = length * hotPressCavityCount + (hotPressCavityCount - 1) * 20 + 40;
  const hotPressTemplateWidth = width + 40;
  const waterTemplateLength = length * waterCavityCount + (waterCavityCount - 1) * 20 + 40;
  const waterTemplateWidth = width + 40;
  
  const hotPressTemplateVolume = (hotPressTemplateLength * hotPressTemplateWidth * 15) / 1000 * hotPressSetCount;
  const waterTemplateVolume = (waterTemplateLength * waterTemplateWidth * 30) / 1000 * waterCavityCount;
  const templateVolume = hotPressTemplateVolume + waterTemplateVolume;
  const templateWeight = templateVolume * config.template.density;
  const templateCost = templateWeight * config.template.unitPrice;

  // 计算加工成本 (根据穴数调整)
  const absorbMoldCost = config.processing.absorbMold.time * config.processing.absorbMold.unitPrice * waterCavityCount;
  const hotPressMoldCost = config.processing.hotPressMold.time * config.processing.hotPressMold.unitPrice * hotPressCavityCount;

  // 计算人工及其他费用
  const laborConfig = config.labor;
  const netWrapCost = laborConfig.netWrap.time * laborConfig.netWrap.unitPrice * waterCavityCount;
  const drillingCost = laborConfig.drilling.time * laborConfig.drilling.unitPrice * (waterCavityCount + hotPressCavityCount);
  const assemblyCost = (laborConfig.assembly || 0) * Math.max(waterCavityCount, hotPressCavityCount);
  const designCost = laborConfig.design || 0;
  const shippingCost = laborConfig.shipping || 0;
  const othersCost = laborConfig.others || 0;
  const managementCost = laborConfig.management || 0;
  const polishCost = (config.processing.polish || 0) * hotPressCavityCount;

  const materialCost = absCost + alumCost + templateCost + othersCost;
  const processingCost = absorbMoldCost + hotPressMoldCost + polishCost;
  const laborCost = netWrapCost + drillingCost + assemblyCost + designCost + shippingCost + managementCost;

  const totalCost = materialCost + processingCost + laborCost;
  const profit = totalCost * config.profit;
  const moldQuote = (totalCost + profit) * heightDiscount;

  // 最低价限制
  const finalMoldPrice = Math.max(moldQuote, config.minPrice);

  return {
    materialCost: {
      abs: absCost,
      aluminum: alumCost,
      template: templateCost,
      others: othersCost,
      total: materialCost,
    },
    processingCost: {
      absorbMold: absorbMoldCost,
      hotPressMold: hotPressMoldCost,
      polish: polishCost,
      total: processingCost,
    },
    laborCost: {
      netWrap: netWrapCost,
      drilling: drillingCost,
      assembly: assemblyCost,
      design: designCost,
      shipping: shippingCost,
      management: managementCost,
      total: laborCost,
    },
    dimensions: {
      abs: { length: absLength, width: absWidth, height: absHeight, weight: absWeight },
      aluminum: { length: alumLength, width: alumWidth, height: alumHeight, weight: alumWeight },
    },
    templateDimensions: {
      hotPress: { length: hotPressTemplateLength, width: hotPressTemplateWidth, height: 15 },
      water: { length: waterTemplateLength, width: waterTemplateWidth, height: 30 },
    },
    cavityCounts: {
      water: waterCavityCount,
      hotPress: hotPressCavityCount,
      hotPressSet: hotPressSetCount,
    },
    heightDiscount,
    moldHeight,
    totalCost,
    profit,
    moldQuote: finalMoldPrice,
    taxIncluded: finalMoldPrice * (1 + TAX_RATE),
  };
};

// 计算含税价
export const calculateTaxIncluded = (price) => {
  return price * (1 + TAX_RATE);
};

// 格式化货币
export const formatCurrency = (value) => {
  if (value === undefined || value === null || isNaN(value)) return '¥0.00';
  return `¥${value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
};

// 获取工艺列表
export const getProcessList = () => {
  return Object.keys(PROCESS_CONFIG);
};

// 获取其他工艺选项
export const getOtherProcessOptions = (processType) => {
  const config = PROCESS_CONFIG[processType];
  if (!config) return [];
  return Object.keys(config.otherProcess);
};
