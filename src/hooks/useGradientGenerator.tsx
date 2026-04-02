import { useState, useCallback } from 'react';
import { colorToParam } from '@/lib/utils';
import { recommendBestColorPair } from '@/lib/colorUtils';

export interface GradientConfig {
  primaryColor: string;
  secondaryColor: string;
  width: number;
  height: number;
}

export function useGradientGenerator() {
  const [primaryColor, setPrimaryColor] = useState<string>('#5135FF');
  const [secondaryColor, setSecondaryColor] = useState<string>('#FF5828');
  const [width, setWidth] = useState(600);
  const [height, setHeight] = useState(400);
  const [svgContent, setSvgContent] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);

  // 生成渐变色(使用主色和次色以及它们的中间色)
  const generateColors = useCallback((): string[] => {
    const colors = [primaryColor, secondaryColor];
    
    // 添加中间过渡色使渐变更平滑
    const primary = hexToRGB(primaryColor);
    const secondary = hexToRGB(secondaryColor);
    
    // 生成中间色
    const mid1 = {
      r: Math.round(primary.r * 0.75 + secondary.r * 0.25),
      g: Math.round(primary.g * 0.75 + secondary.g * 0.25),
      b: Math.round(primary.b * 0.75 + secondary.b * 0.25),
    };
    const mid2 = {
      r: Math.round(primary.r * 0.25 + secondary.r * 0.75),
      g: Math.round(primary.g * 0.25 + secondary.g * 0.75),
      b: Math.round(primary.b * 0.25 + secondary.b * 0.75),
    };
    
    colors.splice(1, 0, rgbToHex(mid1), rgbToHex(mid2));
    
    return colors;
  }, [primaryColor, secondaryColor]);

  const generateGradient = useCallback(async () => {
    setIsGenerating(true);
    try {
      const colors = generateColors();
      const params = new URLSearchParams();
      colors.forEach(color => params.append('colors', colorToParam(color)));
      params.append('width', width.toString());
      params.append('height', height.toString());
      const response = await fetch(`/api?${params.toString()}`);
      const svg = await response.text();
      setSvgContent(svg);
    } catch (error) {
      console.error('Error generating gradient:', error);
    } finally {
      setIsGenerating(false);
    }
  }, [generateColors, width, height]);

  const downloadGradient = useCallback(() => {
    if (!svgContent) return;
    
    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gradient-${Date.now()}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [svgContent]);

  // 交换主色和次色
  const swapColors = useCallback(() => {
    setPrimaryColor(secondaryColor);
    setSecondaryColor(primaryColor);
  }, [primaryColor, secondaryColor]);

  // 随机生成颜色
  const randomizeColors = useCallback(() => {
    const randomColor = () => '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
    setPrimaryColor(randomColor());
    setSecondaryColor(randomColor());
  }, []);

  // 智能推荐次色
  const recommendSecondaryColor = useCallback(() => {
    const recommendations = recommendBestColorPair(primaryColor);
    if (recommendations.length > 0) {
      setSecondaryColor(recommendations[0].color);
    }
  }, [primaryColor]);

  return {
    primaryColor,
    setPrimaryColor,
    secondaryColor,
    setSecondaryColor,
    width,
    setWidth,
    height,
    setHeight,
    svgContent,
    isGenerating,
    generateGradient,
    downloadGradient,
    swapColors,
    randomizeColors,
    recommendSecondaryColor,
  };
}

// 辅助函数
function hexToRGB(hex: string): { r: number; g: number; b: number } {
  return {
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16),
  };
}

function rgbToHex(rgb: { r: number; g: number; b: number }): string {
  const toHex = (c: number) => {
    const hex = Math.max(0, Math.min(255, c)).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return '#' + toHex(rgb.r) + toHex(rgb.g) + toHex(rgb.b).toUpperCase();
}
