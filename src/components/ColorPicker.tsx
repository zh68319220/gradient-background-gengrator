'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { ColorWheel } from './ColorWheel';
import { ColorRecommendation } from './ColorRecommendation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Shuffle, Wand2, Palette, RefreshCcw } from 'lucide-react';
import { generateHarmonyColors } from '@/lib/colorUtils';

type SelectionMode = 'free' | 'recommend';

interface ColorPickerProps {
  primaryColor: string;
  secondaryColor: string;
  onPrimaryChange: (color: string) => void;
  onSecondaryChange: (color: string) => void;
  onSwapColors: () => void;
  onRandomColors: () => void;
  className?: string;
}

/**
 * 色彩选择器组件
 * 整合色轮选择和智能推荐两种模式
 */
export function ColorPicker({
  primaryColor,
  secondaryColor,
  onPrimaryChange,
  onSecondaryChange,
  onSwapColors,
  onRandomColors,
  className,
}: ColorPickerProps) {
  const [mode, setMode] = useState<SelectionMode>('free');

  // 应用推荐颜色
  const handleRecommendSelect = (color: string) => {
    onSecondaryChange(color);
    // 切换到自由模式以便用户微调
    setMode('free');
  };

  // 随机生成和谐配色
  const handleSmartRandom = () => {
    const harmonies = ['complementary', 'analogous', 'triadic', 'split-complementary'] as const;
    const randomHarmony = harmonies[Math.floor(Math.random() * harmonies.length)];
    const colors = generateHarmonyColors(primaryColor, randomHarmony);
    if (colors.length > 1) {
      onSecondaryChange(colors[1]);
    }
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* 模式切换 */}
      <div className="flex items-center justify-between pb-2 border-b border-border">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-primary" />
          <h2 className="font-display font-semibold text-lg">色彩选择</h2>
        </div>
        <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
          <button
            onClick={() => setMode('free')}
            className={cn(
              'px-3 py-1.5 text-sm font-medium rounded-md transition-all',
              mode === 'free'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            自由选择
          </button>
          <button
            onClick={() => setMode('recommend')}
            className={cn(
              'px-3 py-1.5 text-sm font-medium rounded-md transition-all',
              mode === 'recommend'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            智能推荐
          </button>
        </div>
      </div>

      {/* 颜色输入 */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">主色</label>
          <div className="flex items-center gap-2">
            <Input
              type="color"
              value={primaryColor}
              onChange={(e) => onPrimaryChange(e.target.value)}
              className="w-12 h-10 p-1 rounded-lg cursor-pointer border-2"
            />
            <Input
              type="text"
              value={primaryColor.toUpperCase()}
              onChange={(e) => onPrimaryChange(e.target.value)}
              className="font-mono text-sm flex-1"
              placeholder="#000000"
            />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">次色</label>
          <div className="flex items-center gap-2">
            <Input
              type="color"
              value={secondaryColor}
              onChange={(e) => onSecondaryChange(e.target.value)}
              className="w-12 h-10 p-1 rounded-lg cursor-pointer border-2"
            />
            <Input
              type="text"
              value={secondaryColor.toUpperCase()}
              onChange={(e) => onSecondaryChange(e.target.value)}
              className="font-mono text-sm flex-1"
              placeholder="#000000"
            />
          </div>
        </div>
      </div>

      {/* 快捷操作 */}
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onSwapColors}
          className="flex-1"
        >
          <RefreshCcw className="w-4 h-4 mr-2" />
          交换颜色
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleSmartRandom}
          className="flex-1"
        >
          <Wand2 className="w-4 h-4 mr-2" />
          智能随机
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={onRandomColors}
          className="flex-1"
        >
          <Shuffle className="w-4 h-4 mr-2" />
          完全随机
        </Button>
      </div>

      {/* 根据模式显示不同内容 */}
      {mode === 'free' ? (
        <ColorWheel
          primaryColor={primaryColor}
          secondaryColor={secondaryColor}
          onPrimaryChange={onPrimaryChange}
          onSecondaryChange={onSecondaryChange}
        />
      ) : (
        <ColorRecommendation
          baseColor={primaryColor}
          onSelectColor={handleRecommendSelect}
        />
      )}

      {/* 当前渐变预览 */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-muted-foreground">当前渐变预览</label>
        <div
          className="h-16 rounded-xl border-2 border-border shadow-inner"
          style={{
            background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
          }}
        />
      </div>
    </div>
  );
}
