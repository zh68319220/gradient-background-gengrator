/**
 * 色彩工具函数测试
 * 测试色彩转换、色彩和谐算法等功能
 */

import {
  hexToHSL,
  hslToHex,
  generateHarmonyColors,
  getContrastRatio,
  recommendBestColorPair,
  getColorFromWheel,
  getWheelPositionFromColor,
  type ColorHarmony,
} from '../colorUtils';

// 测试颜色转换
function testColorConversion() {
  console.log('=== 测试颜色转换 ===\n');
  
  const testColors = ['#FF0000', '#00FF00', '#0000FF', '#FFFFFF', '#000000', '#5135FF', '#FF5828'];
  
  let passed = 0;
  let failed = 0;
  
  for (const hex of testColors) {
    // 测试 hex -> HSL -> hex
    const hsl = hexToHSL(hex);
    const backToHex = hslToHex(hsl);
    
    // 允许小误差
    const isEqual = hex.toUpperCase() === backToHex.toUpperCase();
    
    if (isEqual) {
      console.log(`✓ ${hex} -> HSL(${hsl.h}, ${hsl.s}%, ${hsl.l}%) -> ${backToHex}`);
      passed++;
    } else {
      console.log(`✗ ${hex} -> HSL(${hsl.h}, ${hsl.s}%, ${hsl.l}%) -> ${backToHex} (期望: ${hex})`);
      failed++;
    }
  }
  
  console.log(`\n颜色转换测试: ${passed} 通过, ${failed} 失败\n`);
  return failed === 0;
}

// 测试色彩和谐
function testColorHarmony() {
  console.log('=== 测试色彩和谐 ===\n');
  
  const baseColor = '#FF0000'; // 红色
  const harmonies: ColorHarmony[] = ['complementary', 'analogous', 'triadic', 'split-complementary', 'tetradic', 'monochromatic'];
  
  let passed = 0;
  let failed = 0;
  
  for (const harmony of harmonies) {
    const colors = generateHarmonyColors(baseColor, harmony);
    
    // 验证生成的颜色数量
    let expectedCount = 2;
    if (harmony === 'analogous' || harmony === 'split-complementary') expectedCount = 3;
    if (harmony === 'triadic') expectedCount = 3;
    if (harmony === 'tetradic') expectedCount = 4;
    if (harmony === 'monochromatic') expectedCount = 4;
    
    if (colors.length === expectedCount) {
      console.log(`✓ ${harmony}: 生成 ${colors.length} 个颜色 [${colors.join(', ')}]`);
      passed++;
    } else {
      console.log(`✗ ${harmony}: 期望 ${expectedCount} 个颜色, 实际 ${colors.length} 个`);
      failed++;
    }
  }
  
  console.log(`\n色彩和谐测试: ${passed} 通过, ${failed} 失败\n`);
  return failed === 0;
}

// 测试对比度计算
function testContrastRatio() {
  console.log('=== 测试对比度计算 ===\n');
  
  const testCases = [
    { color1: '#FFFFFF', color2: '#000000', expected: 21, tolerance: 0.1 }, // 黑白对比度应为21:1
    { color1: '#FFFFFF', color2: '#FFFFFF', expected: 1, tolerance: 0.1 },   // 相同颜色对比度应为1:1
    { color1: '#000000', color2: '#000000', expected: 1, tolerance: 0.1 },   // 相同颜色对比度应为1:1
  ];
  
  let passed = 0;
  let failed = 0;
  
  for (const { color1, color2, expected, tolerance } of testCases) {
    const ratio = getContrastRatio(color1, color2);
    const isClose = Math.abs(ratio - expected) <= tolerance;
    
    if (isClose) {
      console.log(`✓ ${color1} vs ${color2}: 对比度 ${ratio.toFixed(2)}:1 (期望: ${expected}:1)`);
      passed++;
    } else {
      console.log(`✗ ${color1} vs ${color2}: 对比度 ${ratio.toFixed(2)}:1 (期望: ${expected}:1)`);
      failed++;
    }
  }
  
  console.log(`\n对比度测试: ${passed} 通过, ${failed} 失败\n`);
  return failed === 0;
}

// 测试智能推荐
function testRecommendBestColorPair() {
  console.log('=== 测试智能配色推荐 ===\n');
  
  const testColors = ['#FF0000', '#00FF00', '#0000FF', '#5135FF'];
  
  let passed = 0;
  let failed = 0;
  
  for (const color of testColors) {
    const recommendations = recommendBestColorPair(color);
    
    if (recommendations.length > 0 && recommendations.length <= 3) {
      console.log(`✓ ${color} 推荐:`);
      recommendations.forEach((rec, i) => {
        console.log(`  ${i + 1}. ${rec.color} (${rec.harmony}) - ${rec.reason}`);
      });
      passed++;
    } else {
      console.log(`✗ ${color}: 推荐数量异常 (${recommendations.length})`);
      failed++;
    }
  }
  
  console.log(`\n智能推荐测试: ${passed} 通过, ${failed} 失败\n`);
  return failed === 0;
}

// 测试色轮位置转换
function testWheelPosition() {
  console.log('=== 测试色轮位置转换 ===\n');
  
  const testColors = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF'];
  
  let passed = 0;
  let failed = 0;
  
  for (const color of testColors) {
    const pos = getWheelPositionFromColor(color);
    const backToColor = getColorFromWheel(pos.angle, pos.radius);
    
    // 获取原始HSL和转换后的HSL进行比较
    const originalHSL = hexToHSL(color);
    const convertedHSL = hexToHSL(backToColor);
    
    // 色相应该接近(允许10度误差)
    const hueDiff = Math.abs(originalHSL.h - convertedHSL.h);
    const isHueClose = hueDiff <= 10 || hueDiff >= 350;
    
    if (isHueClose) {
      console.log(`✓ ${color}: 角度=${pos.angle.toFixed(1)}°, 半径=${pos.radius.toFixed(2)}`);
      passed++;
    } else {
      console.log(`✗ ${color}: 色相差异 ${hueDiff}°`);
      failed++;
    }
  }
  
  console.log(`\n色轮位置测试: ${passed} 通过, ${failed} 失败\n`);
  return failed === 0;
}

// 运行所有测试
export function runAllTests() {
  console.log('\n');
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║         色彩工具函数测试套件                          ║');
  console.log('╚════════════════════════════════════════════════════════╝');
  console.log('\n');
  
  const results = [
    testColorConversion(),
    testColorHarmony(),
    testContrastRatio(),
    testRecommendBestColorPair(),
    testWheelPosition(),
  ];
  
  const allPassed = results.every(r => r);
  
  console.log('╔════════════════════════════════════════════════════════╗');
  if (allPassed) {
    console.log('║         ✓ 所有测试通过!                               ║');
  } else {
    console.log('║         ✗ 部分测试失败                                ║');
  }
  console.log('╚════════════════════════════════════════════════════════╝');
  console.log('\n');
  
  return allPassed;
}

// 如果直接运行此文件,执行测试
if (typeof window !== 'undefined') {
  // 浏览器环境
  (window as unknown as { runColorTests: typeof runAllTests }).runColorTests = runAllTests;
} else {
  // Node环境
  runAllTests();
}
