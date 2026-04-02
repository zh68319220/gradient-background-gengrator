import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function colorToParam(color: string): string {
  if (color.startsWith('#')) {
    return 'hex_' + color.slice(1);
  }
  return color;
}

export function paramToColor(param: string): string {
  if (param.startsWith('hex_')) {
    return '#' + param.slice(4);
  }
  return param;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export function hexToRgb(hex: string): RGB {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 };
}

export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
    const hex = Math.round(Math.max(0, Math.min(255, x))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}

export function rgbToHsl(r: number, g: number, b: number): HSL {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

export function hslToRgb(h: number, s: number, l: number): RGB {
  h /= 360;
  s /= 100;
  l /= 100;
  let r, g, b;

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

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255)
  };
}

export function hexToHsl(hex: string): HSL {
  const rgb = hexToRgb(hex);
  return rgbToHsl(rgb.r, rgb.g, rgb.b);
}

export function hslToHex(h: number, s: number, l: number): string {
  const rgb = hslToRgb(h, s, l);
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

export type HarmonyType = 'complementary' | 'analogous' | 'triadic' | 'splitComplementary' | 'tetradic' | 'monochromatic';

export interface ColorRecommendation {
  primary: string;
  secondary: string;
  type: HarmonyType;
  name: string;
}

export function generateColorHarmonies(primaryColor: string): ColorRecommendation[] {
  const hsl = hexToHsl(primaryColor);
  const recommendations: ColorRecommendation[] = [];

  const complementaryHue = (hsl.h + 180) % 360;
  recommendations.push({
    primary: primaryColor,
    secondary: hslToHex(complementaryHue, hsl.s, hsl.l),
    type: 'complementary',
    name: '互补色'
  });

  const analogousHues = [(hsl.h - 30 + 360) % 360, (hsl.h + 30) % 360];
  recommendations.push({
    primary: primaryColor,
    secondary: hslToHex(analogousHues[1], hsl.s, hsl.l),
    type: 'analogous',
    name: '类似色'
  });

  const triadicHues = [(hsl.h + 120) % 360, (hsl.h + 240) % 360];
  recommendations.push({
    primary: primaryColor,
    secondary: hslToHex(triadicHues[0], hsl.s, hsl.l),
    type: 'triadic',
    name: '三角色'
  });

  const splitCompHues = [(hsl.h + 150) % 360, (hsl.h + 210) % 360];
  recommendations.push({
    primary: primaryColor,
    secondary: hslToHex(splitCompHues[0], hsl.s, hsl.l),
    type: 'splitComplementary',
    name: '分裂互补'
  });

  const tetradicHues = [(hsl.h + 90) % 360, (hsl.h + 180) % 360, (hsl.h + 270) % 360];
  recommendations.push({
    primary: primaryColor,
    secondary: hslToHex(tetradicHues[0], hsl.s, hsl.l),
    type: 'tetradic',
    name: '四方形色'
  });

  const monoLightness = Math.max(10, Math.min(90, hsl.l + 30));
  recommendations.push({
    primary: primaryColor,
    secondary: hslToHex(hsl.h, hsl.s, monoLightness),
    type: 'monochromatic',
    name: '单色渐变'
  });

  return recommendations;
}

export function getBestColorRecommendation(primaryColor: string): ColorRecommendation {
  const recommendations = generateColorHarmonies(primaryColor);
  return recommendations[0];
}

export function getAllColorRecommendations(primaryColor: string): ColorRecommendation[] {
  return generateColorHarmonies(primaryColor);
}

export function isValidHexColor(color: string): boolean {
  return /^#?([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color);
}

export function normalizeHexColor(color: string): string {
  if (!color.startsWith('#')) {
    color = '#' + color;
  }
  if (color.length === 4) {
    const r = color[1], g = color[2], b = color[3];
    return '#' + r + r + g + g + b + b;
  }
  return color;
}