import {
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  hexToHsl,
  hslToHex,
  generateColorHarmonies,
  getBestColorRecommendation,
  isValidHexColor,
  normalizeHexColor
} from './utils';

console.log('🧪 开始测试色彩工具函数...\n');

let passedTests = 0;
let failedTests = 0;

function test(name: string, fn: () => boolean) {
  try {
    const result = fn();
    if (result) {
      console.log(`✅ ${name}`);
      passedTests++;
    } else {
      console.log(`❌ ${name}`);
      failedTests++;
    }
  } catch (error) {
    console.log(`❌ ${name} - 异常: ${error}`);
    failedTests++;
  }
}

test('hexToRgb 转换红色 #FF0000', () => {
  const rgb = hexToRgb('#FF0000');
  return rgb.r === 255 && rgb.g === 0 && rgb.b === 0;
});

test('hexToRgb 转换绿色 #00FF00', () => {
  const rgb = hexToRgb('#00FF00');
  return rgb.r === 0 && rgb.g === 255 && rgb.b === 0;
});

test('rgbToHex 转换红色 (255, 0, 0)', () => {
  const hex = rgbToHex(255, 0, 0);
  return hex.toLowerCase() === '#ff0000';
});

test('rgbToHsl 转换红色 (255, 0, 0)', () => {
  const hsl = rgbToHsl(255, 0, 0);
  return hsl.h === 0 && hsl.s === 100 && hsl.l === 50;
});

test('hexToHsl 转换蓝色 #0000FF', () => {
  const hsl = hexToHsl('#0000FF');
  return hsl.h === 240 && hsl.s === 100 && hsl.l === 50;
});

test('hslToHex 往返转换', () => {
  const original = '#5135FF';
  const hsl = hexToHsl(original);
  const converted = hslToHex(hsl.h, hsl.s, hsl.l);
  return converted.toLowerCase() === original.toLowerCase();
});

test('rgbToHex 往返转换', () => {
  const original = '#FF5828';
  const rgb = hexToRgb(original);
  const converted = rgbToHex(rgb.r, rgb.g, rgb.b);
  return converted.toLowerCase() === original.toLowerCase();
});

test('generateColorHarmonies 返回 6 种推荐', () => {
  const recommendations = generateColorHarmonies('#FF0000');
  return recommendations.length === 6;
});

test('generateColorHarmonies 包含互补色', () => {
  const recommendations = generateColorHarmonies('#FF0000');
  return recommendations.some(r => r.type === 'complementary');
});

test('generateColorHarmonies 包含类似色', () => {
  const recommendations = generateColorHarmonies('#FF0000');
  return recommendations.some(r => r.type === 'analogous');
});

test('getBestColorRecommendation 返回有效推荐', () => {
  const rec = getBestColorRecommendation('#5135FF');
  return rec.primary && rec.secondary && rec.type && rec.name;
});

test('isValidHexColor 验证 #FF0000', () => {
  return isValidHexColor('#FF0000');
});

test('isValidHexColor 验证 3位颜色 #F00', () => {
  return isValidHexColor('#F00');
});

test('isValidHexColor 拒绝无效颜色', () => {
  return !isValidHexColor('invalid');
});

test('normalizeHexColor 处理无前缀颜色', () => {
  const normalized = normalizeHexColor('FF0000');
  return normalized === '#FF0000';
});

test('normalizeHexColor 处理3位颜色', () => {
  const normalized = normalizeHexColor('#F00');
  return normalized === '#FF0000';
});

console.log('\n🎨 测试色彩推荐组合:');
const testColor = '#5135FF';
const recommendations = generateColorHarmonies(testColor);
console.log(`主色: ${testColor}`);
recommendations.forEach((rec, index) => {
  console.log(`  ${index + 1}. ${rec.name} (${rec.type}): ${rec.secondary}`);
});

console.log('\n📊 测试结果总结:');
console.log(`✅ 通过: ${passedTests}`);
console.log(`❌ 失败: ${failedTests}`);
console.log(`📈 通过率: ${((passedTests / (passedTests + failedTests)) * 100).toFixed(1)}%`);

if (failedTests === 0) {
  console.log('\n🎉 所有测试通过！');
} else {
  console.log('\n⚠️ 部分测试失败，请检查代码！');
}

export { passedTests, failedTests };
