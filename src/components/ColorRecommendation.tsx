'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { recommendBestColorPair, ColorHarmony } from '@/lib/colorUtils';
import { Sparkles, Check } from 'lucide-react';

interface ColorRecommendationProps {
  baseColor: string;
  onSelectColor: (color: string) => void;
  className?: string;
}

/**
 * 颜色推荐组件
 * 根据用户选择的主色,推荐最佳配色方案
 */
export function ColorRecommendation({
  baseColor,
  onSelectColor,
  className,
}: ColorRecommendationProps) {
  const recommendations = recommendBestColorPair(baseColor);

  const getHarmonyLabel = (harmony: ColorHarmony): string => {
    const labels: Record<ColorHarmony, string> = {
      'complementary': '互补色',
      'analogous': '类似色',
      'triadic': '三色组',
      'split-complementary': '分裂互补',
      'tetradic': '四色组',
      'monochromatic': '单色',
    };
    return labels[harmony];
  };

  const getHarmonyColor = (harmony: ColorHarmony): string => {
    const colors: Record<ColorHarmony, string> = {
      'complementary': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
      'analogous': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
      'triadic': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
      'split-complementary': 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
      'tetradic': 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
      'monochromatic': 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    };
    return colors[harmony];
  };

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-primary" />
        <h3 className="font-display font-semibold text-lg">智能配色推荐</h3>
      </div>
      
      <p className="text-sm text-muted-foreground">
        基于色彩理论,为您推荐与主色 <span className="font-mono font-medium text-foreground">{baseColor.toUpperCase()}</span> 最佳搭配的颜色
      </p>

      <div className="space-y-3">
        {recommendations.map((rec, index) => (
          <button
            key={index}
            onClick={() => onSelectColor(rec.color)}
            className="w-full group relative overflow-hidden rounded-xl border border-border bg-card p-4 text-left transition-all hover:shadow-md hover:border-primary/50 hover:-translate-y-0.5"
          >
            <div className="flex items-center gap-4">
              {/* 颜色预览 */}
              <div className="flex-shrink-0">
                <div
                  className="w-16 h-16 rounded-xl shadow-inner border-2 border-white dark:border-gray-700"
                  style={{ backgroundColor: rec.color }}
                />
              </div>

              {/* 推荐信息 */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={cn(
                    'text-xs font-medium px-2 py-0.5 rounded-full',
                    getHarmonyColor(rec.harmony)
                  )}>
                    {getHarmonyLabel(rec.harmony)}
                  </span>
                  {index === 0 && (
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                      最佳推荐
                    </span>
                  )}
                </div>
                <div className="font-mono text-sm font-medium text-foreground mb-1">
                  {rec.color.toUpperCase()}
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {rec.reason}
                </p>
              </div>

              {/* 选择指示器 */}
              <div className="flex-shrink-0 w-8 h-8 rounded-full border-2 border-border flex items-center justify-center group-hover:border-primary group-hover:bg-primary transition-colors">
                <Check className="w-4 h-4 text-transparent group-hover:text-primary-foreground transition-colors" />
              </div>
            </div>

            {/* 渐变预览条 */}
            <div
              className="absolute bottom-0 left-0 right-0 h-1 opacity-50"
              style={{
                background: `linear-gradient(to right, ${baseColor}, ${rec.color})`,
              }}
            />
          </button>
        ))}
      </div>

      {/* 色彩理论说明 */}
      <div className="mt-4 p-3 bg-muted/50 rounded-lg">
        <h4 className="text-sm font-medium text-foreground mb-2">配色原理</h4>
        <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-red-400" />
            <span>互补色: 180°对比</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-green-400" />
            <span>类似色: 30°邻近</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-blue-400" />
            <span>三色组: 120°均衡</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-purple-400" />
            <span>分裂互补: 150°/210°</span>
          </div>
        </div>
      </div>
    </div>
  );
}
