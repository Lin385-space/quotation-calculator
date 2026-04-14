import { useState, useMemo } from 'react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { 
  calculateMoldCost, 
  calculateTaxIncluded,
  getProcessList,
  getOtherProcessOptions,
  formatCurrency
} from './utils/calculator';
import { PROCESS_CONFIG, TAX_RATE } from './config/priceConfig';

function App() {
  const [productParams, setProductParams] = useState({
    length: 300,
    width: 200,
    height: 60,
  });

  const [processType, setProcessType] = useState('干压黄');
  const [moldType, setMoldType] = useState('干压模');
  const [aluminumType, setAluminumType] = useState('cast');
  const [isPremium, setIsPremium] = useState(false);
  const [selectedProcesses, setSelectedProcesses] = useState([]);
  const [includeTax, setIncludeTax] = useState(true);
  const [quantity, setQuantity] = useState(1000);
  const [unitPriceInput, setUnitPriceInput] = useState('');
  
  const [moldParams, setMoldParams] = useState({
    waterCavityCount: 1,
    hotPressCavityCount: 1,
    hotPressSetCount: 1,
  });

  const processList = getProcessList();
  const otherOptions = getOtherProcessOptions(processType);

  const handleProcessChange = (type) => {
    setProcessType(type);
    setSelectedProcesses([]);
    if (type.includes('湿压')) {
      setMoldType('湿压模');
    } else {
      setMoldType('干压模');
    }
  };

  const toggleProcess = (process) => {
    setSelectedProcesses(prev => 
      prev.includes(process) 
        ? prev.filter(p => p !== process)
        : [...prev, process]
    );
  };

  const productResult = useMemo(() => {
    const config = PROCESS_CONFIG[processType];
    const area = productParams.length * productParams.width + 
                 2 * (productParams.length + productParams.width) * productParams.height * 0.5;
    const weight = area * (config?.gradients?.[0]?.coefficient || 0.00004);
    const gradient = config?.gradients?.find(g => weight >= g.minWeight && weight < g.maxWeight) 
      || config?.gradients?.[config.gradients.length - 1];
    
    let finalUnitPrice = unitPriceInput ? parseFloat(unitPriceInput) : 0;
    
    if (!unitPriceInput && gradient) {
      finalUnitPrice = gradient.basePrice / 1000;
    }
    
    if (isPremium && config?.premium > 0) {
      finalUnitPrice += config.premium / 1000;
    }

    const otherProcessTotal = selectedProcesses.reduce((sum, p) => 
      sum + (config?.otherProcess?.[p] || 0), 0);
    finalUnitPrice += otherProcessTotal;

    return {
      unitPrice: finalUnitPrice,
      weight,
      gradient: gradient?.name || '默认',
      area,
      isPremium,
      premium: isPremium ? (config?.premium || 0) : 0,
      otherProcessTotal,
      basePrice: gradient?.basePrice || 0,
    };
  }, [productParams, processType, isPremium, selectedProcesses, unitPriceInput]);

  const moldResult = useMemo(() => {
    return calculateMoldCost(
      productParams.length,
      productParams.width,
      productParams.height,
      moldType,
      aluminumType,
      moldParams
    );
  }, [productParams, moldType, aluminumType, moldParams]);

  const totalProductPrice = productResult.unitPrice * quantity;
  const finalProductPrice = includeTax 
    ? calculateTaxIncluded(totalProductPrice) 
    : totalProductPrice;
  const finalMoldPrice = includeTax 
    ? moldResult.taxIncluded 
    : moldResult.moldQuote;
  const grandTotal = finalProductPrice + finalMoldPrice;

  const exportPDF = () => {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('纸托报价单', 105, 20, { align: 'center' });
    
    doc.setFontSize(12);
    doc.text(`日期: ${new Date().toLocaleDateString()}`, 20, 35);
    
    doc.setFontSize(14);
    doc.text('产品信息', 20, 50);
    
    doc.setFontSize(10);
    doc.text(`工艺类型: ${processType}`, 25, 60);
    doc.text(`产品尺寸: ${productParams.length}mm × ${productParams.width}mm × ${productParams.height}mm`, 25, 68);
    doc.text(`产品面积: ${productResult.area.toFixed(2)} mm²`, 25, 76);
    doc.text(`计算克重: ${productResult.weight.toFixed(2)} g`, 25, 84);
    doc.text(`克重梯度: ${productResult.gradient}`, 25, 92);
    doc.text(`数量: ${quantity}`, 25, 100);
    
    if (isPremium) {
      doc.text(`精品加价: +${formatCurrency(productResult.premium)}`, 25, 108);
    }
    if (productResult.otherProcessTotal > 0) {
      doc.text(`其他工艺: +${formatCurrency(productResult.otherProcessTotal)}`, 25, 116);
    }
    
    doc.setFontSize(14);
    doc.text('报价明细', 20, 135);
    
    doc.setFontSize(10);
    let yPos = 145;
    doc.text(`产品单价: ${formatCurrency(productResult.unitPrice)}`, 25, yPos);
    doc.text(`产品总价: ${formatCurrency(totalProductPrice)}`, 120, yPos);
    yPos += 10;
    doc.text(`模具报价: ${formatCurrency(moldResult.moldQuote)}`, 25, yPos);
    doc.text(`含税金额: ${formatCurrency(moldResult.taxIncluded)}`, 120, yPos);
    yPos += 15;
    
    doc.setFontSize(12);
    doc.text(`合计: ${formatCurrency(grandTotal)}`, 25, yPos);
    
    doc.save('报价单.pdf');
  };

  const exportExcel = () => {
    const data = [
      ['纸托报价单'],
      ['日期', new Date().toLocaleDateString()],
      [],
      ['产品信息'],
      ['工艺类型', processType],
      ['产品长度(mm)', productParams.length],
      ['产品宽度(mm)', productParams.width],
      ['产品高度(mm)', productParams.height],
      ['产品面积(mm²)', productResult.area.toFixed(2)],
      ['计算克重(g)', productResult.weight.toFixed(2)],
      ['克重梯度', productResult.gradient],
      ['数量', quantity],
      ['是否精品', isPremium ? '是' : '否'],
      ['其他工艺', selectedProcesses.join(', ')],
      [],
      ['报价明细'],
      ['项目', '不含税', '含税价'],
      ['产品单价(元/个)', productResult.unitPrice.toFixed(2), (productResult.unitPrice * 1.13).toFixed(2)],
      ['产品总价(元)', totalProductPrice.toFixed(2), finalProductPrice.toFixed(2)],
      ['模具报价(元)', moldResult.moldQuote.toFixed(2), moldResult.taxIncluded.toFixed(2)],
      [],
      ['合计', grandTotal.toFixed(2), grandTotal.toFixed(2)],
    ];

    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '报价单');
    XLSX.writeFile(wb, '报价单.xlsx');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
          纸托报价计算器
        </h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 左侧 - 输入参数 */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-blue-600 border-b pb-2">
              参数输入
            </h2>
            
            {/* 工艺选择 */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                工艺类型
              </label>
              <div className="grid grid-cols-2 gap-2">
                {processList.map(proc => (
                  <button
                    key={proc}
                    onClick={() => handleProcessChange(proc)}
                    className={`py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                      processType === proc
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {proc}
                  </button>
                ))}
              </div>
            </div>
            
            {/* 产品尺寸 */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                产品尺寸 (mm)
              </label>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">长</label>
                  <input
                    type="number"
                    value={productParams.length}
                    onChange={(e) => setProductParams({...productParams, length: Number(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">宽</label>
                  <input
                    type="number"
                    value={productParams.width}
                    onChange={(e) => setProductParams({...productParams, width: Number(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">高</label>
                  <input
                    type="number"
                    value={productParams.height}
                    onChange={(e) => setProductParams({...productParams, height: Number(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
            
            {/* 数量 */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                订购数量 (个)
              </label>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            {/* 克重单价 */}
            <div className="mb-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                克重单价 (元/吨)
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={unitPriceInput}
                  onChange={(e) => setUnitPriceInput(e.target.value)}
                  placeholder={productResult.basePrice ? `${productResult.basePrice}` : '请输入'}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                />
                <span className="flex items-center text-sm text-gray-500">
                  参考: {productResult.basePrice || 0}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                留空自动使用参考价，输入后使用自定义单价
              </p>
            </div>
            
            {/* 精品选项 */}
            <div className="mb-6">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPremium}
                  onChange={(e) => setIsPremium(e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">
                  精品干压 (+{PROCESS_CONFIG[processType]?.premium || 0}元/吨)
                </span>
              </label>
            </div>
            
            {/* 其他工艺 */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                其他工艺
              </label>
              <div className="flex flex-wrap gap-2">
                {otherOptions.map(opt => (
                  <label
                    key={opt}
                    className={`flex items-center space-x-1 px-3 py-1 rounded-full text-sm cursor-pointer transition-colors ${
                      selectedProcesses.includes(opt)
                        ? 'bg-blue-100 text-blue-700 border border-blue-300'
                        : 'bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedProcesses.includes(opt)}
                      onChange={() => toggleProcess(opt)}
                      className="hidden"
                    />
                    <span>{opt}</span>
                    <span className="text-xs">
                      {processType.includes('湿压') ? '' : '+'}
                      {PROCESS_CONFIG[processType]?.otherProcess[opt]}
                    </span>
                  </label>
                ))}
              </div>
            </div>
            
            {/* 模具设置 */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-700 mb-3">模具设置</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">模具类型</label>
                  <select
                    value={moldType}
                    onChange={(e) => setMoldType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="干压模">干压模</option>
                    <option value="湿压模">湿压模</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">铝材类型</label>
                  <select
                    value={aluminumType}
                    onChange={(e) => setAluminumType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="cast">铸造铝</option>
                    <option value="profile">型材铝</option>
                  </select>
                </div>
              </div>
              
              {/* 模具穴数设置 */}
              <div className="grid grid-cols-3 gap-3 mt-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">水模穴数</label>
                  <input
                    type="number"
                    min="1"
                    value={moldParams.waterCavityCount}
                    onChange={(e) => setMoldParams({...moldParams, waterCavityCount: Number(e.target.value)})}
                    className="w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">热压穴数</label>
                  <input
                    type="number"
                    min="1"
                    value={moldParams.hotPressCavityCount}
                    onChange={(e) => setMoldParams({...moldParams, hotPressCavityCount: Number(e.target.value)})}
                    className="w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">热压套数</label>
                  <input
                    type="number"
                    min="1"
                    value={moldParams.hotPressSetCount}
                    onChange={(e) => setMoldParams({...moldParams, hotPressSetCount: Number(e.target.value)})}
                    className="w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
              </div>
              
              {/* 模具下料尺寸预览 */}
              <div className="mt-3 text-xs text-gray-500 space-y-1">
                <p className="font-medium text-gray-600">材料下料尺寸:</p>
                <p>ABS下料: {moldResult.dimensions?.abs?.length}×{moldResult.dimensions?.abs?.width}×{moldResult.dimensions?.abs?.height}mm</p>
                <p>铝材下料: {moldResult.dimensions?.aluminum?.length}×{moldResult.dimensions?.aluminum?.width}×{moldResult.dimensions?.aluminum?.height}mm</p>
                <p className="font-medium text-gray-600 mt-2">模板尺寸:</p>
                <p>热压模板: {moldResult.templateDimensions?.hotPress?.length}×{moldResult.templateDimensions?.hotPress?.width}×{moldResult.templateDimensions?.hotPress?.height}mm</p>
                <p>水模模板: {moldResult.templateDimensions?.water?.length}×{moldResult.templateDimensions?.water?.width}×{moldResult.templateDimensions?.water?.height}mm</p>
                {moldResult.heightDiscount < 1 && (
                  <p className="text-orange-600 font-medium">高度折扣: {moldResult.heightDiscount * 10}折</p>
                )}
              </div>
            </div>
            
            {/* 含税开关 */}
            <div className="mb-4">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeTax}
                  onChange={(e) => setIncludeTax(e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">
                  显示含税价 (税率: {(TAX_RATE * 100).toFixed(0)}%)
                </span>
              </label>
            </div>
          </div>
          
          {/* 右侧 - 报价结果 */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-green-600 border-b pb-2">
              报价结果
            </h2>
            
            {/* 产品信息 */}
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-medium text-blue-800 mb-3">产品计算信息</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-gray-600">产品面积:</span>
                  <span className="ml-2 font-medium">{productResult.area?.toFixed(2)} mm²</span>
                </div>
                <div>
                  <span className="text-gray-600">计算克重:</span>
                  <span className="ml-2 font-medium">{productResult.weight?.toFixed(2)} g</span>
                </div>
                <div>
                  <span className="text-gray-600">匹配梯度:</span>
                  <span className="ml-2 font-medium">{productResult.gradient}</span>
                </div>
                <div>
                  <span className="text-gray-600">计算系数:</span>
                  <span className="ml-2 font-medium">
                    {PROCESS_CONFIG[processType]?.gradients?.find(g => g.name === productResult.gradient)?.coefficient}
                  </span>
                </div>
              </div>
            </div>
            
            {/* 产品报价 */}
            <div className="mb-6">
              <h3 className="font-medium text-gray-700 mb-3">产品报价</h3>
              <div className="space-y-2">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">产品单价:</span>
                  <span className="font-medium">{formatCurrency(productResult.unitPrice)} /个</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">数量:</span>
                  <span className="font-medium">{quantity} 个</span>
                </div>
                {isPremium && productResult.premium > 0 && (
                  <div className="flex justify-between py-2 border-b text-orange-600">
                    <span>精品加价:</span>
                    <span className="font-medium">+{formatCurrency(productResult.premium / 1000)}</span>
                  </div>
                )}
                {productResult.otherProcessTotal > 0 && (
                  <div className="flex justify-between py-2 border-b text-orange-600">
                    <span>其他工艺:</span>
                    <span className="font-medium">+{formatCurrency(productResult.otherProcessTotal)}</span>
                  </div>
                )}
                <div className="flex justify-between py-2 border-b bg-gray-50">
                  <span className="text-gray-600">产品总价:</span>
                  <span className="font-medium">{formatCurrency(totalProductPrice)}</span>
                </div>
                <div className="flex justify-between py-2 bg-blue-50">
                  <span className="text-blue-700">产品含税价:</span>
                  <span className="font-bold text-blue-700">{formatCurrency(finalProductPrice)}</span>
                </div>
              </div>
            </div>
            
            {/* 模具报价 */}
            <div className="mb-6">
              <h3 className="font-medium text-gray-700 mb-3">模具报价</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between py-1">
                  <span className="text-gray-600">材料成本:</span>
                  <span>{formatCurrency(moldResult.materialCost?.total)}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-gray-600">加工成本:</span>
                  <span>{formatCurrency(moldResult.processingCost?.total)}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-gray-600">人工及其他:</span>
                  <span>{formatCurrency(moldResult.laborCost?.total)}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-gray-600">成本合计:</span>
                  <span>{formatCurrency(moldResult.totalCost)}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-gray-600">利润:</span>
                  <span>{formatCurrency(moldResult.profit)}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-gray-600">模具报价:</span>
                  <span className="font-medium">{formatCurrency(moldResult.moldQuote)}</span>
                </div>
                <div className="flex justify-between py-2 bg-green-50">
                  <span className="text-green-700">模具含税价:</span>
                  <span className="font-bold text-green-700">{formatCurrency(moldResult.taxIncluded)}</span>
                </div>
              </div>
            </div>
            
            {/* 总计 */}
            <div className="mb-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-gray-800">总计金额:</span>
                <span className="text-2xl font-bold text-yellow-700">{formatCurrency(grandTotal)}</span>
              </div>
            </div>
            
            {/* 导出按钮 */}
            <div className="flex gap-4">
              <button
                onClick={exportPDF}
                className="flex-1 bg-red-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-red-700 transition-colors"
              >
                导出 PDF
              </button>
              <button
                onClick={exportExcel}
                className="flex-1 bg-green-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 transition-colors"
              >
                导出 Excel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
