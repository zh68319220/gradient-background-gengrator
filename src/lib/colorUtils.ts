/**
 * 色彩工具函数
 * 提供颜色转换、色彩理论算法等功能
 */

export interface HSL {
  h: number; // 色相: 0-360
  s: number; // 饱和度: 0-100
  l: number; // 亮度: 0-100
}

export interface RGB {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
}

/**
 * 将十六进制颜色转换为HSL
 */
export function hexToHSL(hex: string): HSL {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/**
 * 将HSL转换为十六进制颜色
 */
export function hslToHex(hsl: HSL): string {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r: number, g: number, b: number;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  const toHex = (c: number) => {
    const hex = Math.round(c * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

/**
 * 将十六进制颜色转换为RGB
 */
export function hexToRGB(hex: string): RGB {
  return {
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16),
  };
}

/**
 * 将RGB转换为十六进制颜色
 */
export function rgbToHex(rgb: RGB): string {
  const toHex = (c: number) => {
    const hex = Math.max(0, Math.min(255, c)).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`.toUpperCase();
}

/**
 * 色彩和谐类型
 */
export type ColorHarmony = 'complementary' | 'analogous' | 'triadic' | 'split-complementary' | 'tetradic' | 'monochromatic';

/**
 * 根据主色和和谐类型生成配色方案
 */
export function generateHarmonyColors(baseColor: string, type: ColorHarmony): string[] {
  const hsl = hexToHSL(baseColor);
  const colors: string[] = [baseColor];

  switch (type) {
    case 'complementary':
      // 互补色: 色相相差180度
      colors.push(hslToHex({ ...hsl, h: (hsl.h + 180) % 360 }));
      break;

    case 'analogous':
      // 类似色: 色相相差±30度
      colors.push(hslToHex({ ...hsl, h: (hsl.h + 30) % 360 }));
      colors.push(hslToHex({ ...hsl, h: (hsl.h - 30 + 360) % 360 }));
      break;

    case 'triadic':
      // 三色组: 色相相差120度
      colors.push(hslToHex({ ...hsl, h: (hsl.h + 120) % 360 }));
      colors.push(hslToHex({ ...hsl, h: (hsl.h + 240) % 360 }));
      break;

    case 'split-complementary':
      // 分裂互补色: 互补色两侧的颜色
      colors.push(hslToHex({ ...hsl, h: (hsl.h + 150) % 360 }));
      colors.push(hslToHex({ ...hsl, h: (hsl.h + 210) % 360 }));
      break;

    case 'tetradic':
      // 四色组: 两组互补色
      colors.push(hslToHex({ ...hsl, h: (hsl.h + 90) % 360 }));
      colors.push(hslToHex({ ...hsl, h: (hsl.h + 180) % 360 }));
      colors.push(hslToHex({ ...hsl, h: (hsl.h + 270) % 360 }));
      break;

    case 'monochromatic':
      // 单色: 同一色相,不同亮度和饱和度
      colors.push(hslToHex({ ...hsl, l: Math.min(90, hsl.l + 20) }));
      colors.push(hslToHex({ ...hsl, l: Math.max(10, hsl.l - 20) }));
      colors.push(hslToHex({ ...hsl, s: Math.min(100, hsl.s + 20) }));
      break;
  }

  return colors;
}

/**
 * 计算两种颜色之间的对比度
 */
export function getContrastRatio(color1: string, color2: string): number {
  const rgb1 = hexToRGB(color1);
  const rgb2 = hexToRGB(color2);

  const luminance1 = getLuminance(rgb1);
  const luminance2 = getLuminance(rgb2);

  const lighter = Math.max(luminance1, luminance2);
  const darker = Math.min(luminance1, luminance2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * 计算颜色的相对亮度
 */
function getLuminance(rgb: RGB): number {
  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((c) => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * 根据主色推荐最佳配色
 * 使用多种色彩和谐算法,选择对比度最佳的组合
 */
export function recommendBestColorPair(baseColor: string): { color: string; harmony: ColorHarmony; reason: string }[] {
  const harmonies: ColorHarmony[] = ['complementary', 'analogous', 'triadic', 'split-complementary'];
  const recommendations: { color: string; harmony: ColorHarmony; reason: string; score: number }[] = [];

  for (const harmony of harmonies) {
    const colors = generateHarmonyColors(baseColor, harmony);
    
    // 计算每种配色方案的得分(基于对比度和视觉吸引力)
    for (let i = 1; i < colors.length; i++) {
      const contrast = getContrastRatio(baseColor, colors[i]);
      const hsl = hexToHSL(colors[i]);
      
      // 评分标准:
      // 1. 对比度在4.5-7之间最佳(既保证可读性又不会过于刺眼)
      // 2. 饱和度适中(30-80)的颜色更美观
      // 3. 亮度适中(30-70)的颜色更舒适
      let score = 0;
      
      // 对比度得分
      if (contrast >= 4.5 && contrast <= 7) {
        score += 30;
      } else if (contrast > 7) {
        score += 20;
      } else {
        score += contrast * 4;
      }
      
      // 饱和度得分
      if (hsl.s >= 30 && hsl.s <= 80) {
        score += 20;
      } else {
        score += 10;
      }
      
      // 亮度得分
      if (hsl.l >= 30 && hsl.l <= 70) {
        score += 20;
      } else {
        score += 10;
      }

      // 和谐类型加分
      if (harmony === 'complementary') score += 15;
      if (harmony === 'analogous') score += 10;
      if (harmony === 'triadic') score += 12;
      if (harmony === 'split-complementary') score += 13;

      let reason = '';
      switch (harmony) {
        case 'complementary':
          reason = '互补色搭配,对比强烈,视觉冲击力强';
          break;
        case 'analogous':
          reason = '类似色搭配,和谐统一,视觉舒适';
          break;
        case 'triadic':
          reason = '三色搭配,色彩丰富,平衡感强';
          break;
        case 'split-complementary':
          reason = '分裂互补色,对比适中,既有冲击力又和谐';
          break;
      }

      recommendations.push({
        color: colors[i],
        harmony,
        reason,
        score,
      });
    }
  }

  // 按得分排序,返回前3个推荐
  return recommendations
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ color, harmony, reason }) => ({ color, harmony, reason }));
}

/**
 * 从色轮位置计算颜色
 * @param angle 角度(0-360度)
 * @param radius 半径比例(0-1)
 * @param saturation 饱和度(0-100)
 */
export function getColorFromWheel(angle: number, radius: number, saturation: number = 100): string {
  const h = angle % 360;
  const s = saturation;
  const l = 50 + (1 - radius) * 40; // 中心较亮,边缘较暗
  return hslToHex({ h, s, l });
}

/**
 * 计算颜色在色轮上的位置
 */
export function getWheelPositionFromColor(color: string): { angle: number; radius: number } {
  const hsl = hexToHSL(color);
  return {
    angle: hsl.h,
    radius: 1 - (hsl.l - 10) / 80, // 反向计算半径
  };
}

/**
 * 生成渐变色(用于色轮背景)
 */
export function generateWheelGradient(): string {
  const colors: string[] = [];
  for (let i = 0; i <= 360; i += 30) {
    colors.push(hslToHex({ h: i, s: 100, l: 50 }));
  }
  return `conic-gradient(from 0deg, ${colors.join(', ')})`;
}
