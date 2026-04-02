'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { 
  hexToHSL, 
  hslToHex, 
  generateHarmonyColors, 
  getContrastRatio, 
  recommendBestColorPair,
  type ColorHarmony 
} from '@/lib/colorUtils';
import { CheckCircle, XCircle, Play, Beaker } from 'lucide-react';

interface TestResult {
  name: string;
  passed: boolean;
  message: string;
}

export default function TestPage() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [harmonyDemo, setHarmonyDemo] = useState<{ type: ColorHarmony; colors: string[] } | null>(null);
  const [recommendDemo, setRecommendDemo] = useState<{ baseColor: string; recommendations: ReturnType<typeof recommendBestColorPair> } | null>(null);

  const runTests = () => {
    setIsRunning(true);
    setResults([]);
    
    setTimeout(() => {
      const testResults: TestResult[] = [];
      
      // 测试1: 颜色转换
      try {
        const testColors = ['#FF0000', '#00FF00', '#0000FF'];
        let passed = true;
        for (const hex of testColors) {
          const hsl = hexToHSL(hex);
          const backToHex = hslToHex(hsl);
          if (hex.toUpperCase() !== backToHex.toUpperCase()) {
            passed = false;
            break;
          }
        }
        testResults.push({
          name: '颜色转换 (Hex ↔ HSL)',
          passed,
          message: passed ? '颜色转换精度正常' : '颜色转换存在误差',
        });
      } catch {
        testResults.push({
          name: '颜色转换 (Hex ↔ HSL)',
          passed: false,
          message: '测试执行出错',
        });
      }

      // 测试2: 色彩和谐
      try {
        const harmonies: ColorHarmony[] = ['complementary', 'analogous', 'triadic'];
        let passed = true;
        for (const harmony of harmonies) {
          const colors = generateHarmonyColors('#FF0000', harmony);
          if (colors.length < 2) {
            passed = false;
            break;
          }
        }
        testResults.push({
          name: '色彩和谐生成',
          passed,
          message: passed ? '所有和谐类型生成正常' : '色彩和谐生成异常',
        });
      } catch {
        testResults.push({
          name: '色彩和谐生成',
          passed: false,
          message: '测试执行出错',
        });
      }

      // 测试3: 对比度计算
      try {
        const ratio = getContrastRatio('#FFFFFF', '#000000');
        const passed = Math.abs(ratio - 21) < 0.5;
        testResults.push({
          name: '对比度计算',
          passed,
          message: passed ? `黑白对比度: ${ratio.toFixed(2)}:1` : '对比度计算异常',
        });
      } catch {
        testResults.push({
          name: '对比度计算',
          passed: false,
          message: '测试执行出错',
        });
      }

      // 测试4: 智能推荐
      try {
        const recommendations = recommendBestColorPair('#5135FF');
        const passed = recommendations.length > 0 && recommendations.length <= 3;
        testResults.push({
          name: '智能配色推荐',
          passed,
          message: passed ? `生成 ${recommendations.length} 个推荐` : '推荐生成异常',
        });
      } catch {
        testResults.push({
          name: '智能配色推荐',
          passed: false,
          message: '测试执行出错',
        });
      }

      setResults(testResults);
      setIsRunning(false);
    }, 500);
  };

  const showHarmonyDemo = () => {
    const types: ColorHarmony[] = ['complementary', 'analogous', 'triadic', 'split-complementary'];
    const randomType = types[Math.floor(Math.random() * types.length)];
    const colors = generateHarmonyColors('#5135FF', randomType);
    setHarmonyDemo({ type: randomType, colors });
  };

  const showRecommendDemo = () => {
    const baseColor = '#FF6B6B';
    const recommendations = recommendBestColorPair(baseColor);
    setRecommendDemo({ baseColor, recommendations });
  };

  return (
    <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl">
            <Beaker className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-display font-bold text-foreground">
            色彩模块测试
          </h1>
          <p className="text-lg text-muted-foreground">
            验证色彩转换、色彩和谐、智能推荐等功能的正确性
          </p>
        </div>

        {/* Test Runner */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">自动测试</h2>
            <Button 
              onClick={runTests} 
              disabled={isRunning}
              className="gap-2"
            >
              <Play className="w-4 h-4" />
              {isRunning ? '测试中...' : '运行测试'}
            </Button>
          </div>

          {results.length > 0 && (
            <div className="space-y-3">
              {results.map((result, index) => (
                <div 
                  key={index}
                  className={`flex items-center gap-3 p-3 rounded-lg ${
                    result.passed ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'
                  }`}
                >
                  {result.passed ? (
                    <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                  )}
                  <div className="flex-1">
                    <div className="font-medium">{result.name}</div>
                    <div className="text-sm text-muted-foreground">{result.message}</div>
                  </div>
                  <span className={`text-sm font-medium ${
                    result.passed ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                  }`}>
                    {result.passed ? '通过' : '失败'}
                  </span>
                </div>
              ))}
              
              <div className="mt-4 p-4 bg-muted rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="font-medium">测试结果汇总</span>
                  <span className="text-sm">
                    通过: {results.filter(r => r.passed).length} / {results.length}
                  </span>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Demo Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Harmony Demo */}
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">色彩和谐演示</h2>
            <Button onClick={showHarmonyDemo} variant="outline" className="w-full mb-4">
              生成和谐配色
            </Button>
            
            {harmonyDemo && (
              <div className="space-y-3">
                <div className="text-sm text-muted-foreground capitalize">
                  类型: {harmonyDemo.type}
                </div>
                <div className="flex gap-2">
                  {harmonyDemo.colors.map((color, i) => (
                    <div key={i} className="flex-1">
                      <div
                        className="h-16 rounded-lg border-2 border-border"
                        style={{ backgroundColor: color }}
                      />
                      <div className="text-xs text-center mt-1 font-mono">{color}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Recommendation Demo */}
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">智能推荐演示</h2>
            <Button onClick={showRecommendDemo} variant="outline" className="w-full mb-4">
              获取推荐配色
            </Button>
            
            {recommendDemo && (
              <div className="space-y-3">
                <div className="text-sm text-muted-foreground">
                  主色: <span className="font-mono">{recommendDemo.baseColor}</span>
                </div>
                {recommendDemo.recommendations.map((rec, i) => (
                  <div key={i} className="flex items-center gap-3 p-2 bg-muted rounded-lg">
                    <div
                      className="w-10 h-10 rounded-lg border border-border"
                      style={{ backgroundColor: rec.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{rec.harmony}</div>
                      <div className="text-xs text-muted-foreground truncate">{rec.reason}</div>
                    </div>
                    <div className="text-xs font-mono">{rec.color}</div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Algorithm Info */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">色彩算法说明</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <h3 className="font-medium text-primary">色彩和谐类型</h3>
              <ul className="space-y-1 text-muted-foreground">
                <li><strong>互补色 (Complementary):</strong> 色相相差180°,对比最强烈</li>
                <li><strong>类似色 (Analogous):</strong> 色相相差±30°,和谐统一</li>
                <li><strong>三色组 (Triadic):</strong> 色相相差120°,色彩丰富均衡</li>
                <li><strong>分裂互补 (Split-Complementary):</strong> 互补色两侧,对比适中</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h3 className="font-medium text-primary">推荐算法</h3>
              <ul className="space-y-1 text-muted-foreground">
                <li><strong>对比度评分:</strong> 4.5-7之间为最佳可读范围</li>
                <li><strong>饱和度评分:</strong> 30-80为视觉舒适范围</li>
                <li><strong>亮度评分:</strong> 30-70为视觉舒适范围</li>
                <li><strong>和谐类型加权:</strong> 根据应用场景调整权重</li>
              </ul>
            </div>
          </div>
        </Card>

      </div>
    </div>
  );
}
