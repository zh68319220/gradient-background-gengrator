# Gradient Background Generator

一个功能强大的 Next.js 应用程序,用于创建令人惊叹的 SVG 渐变背景,支持实时预览和智能色彩推荐。

## ✨ 新功能: 智能色彩选择系统

我们全新设计了色彩选择模块,提供两种色彩选择模式:

### 🎨 自由选择模式
- **交互式色轮**: 在色轮上直观选择两种颜色
- **拖拽操作**: 支持拖拽调整主色和次色位置
- **实时预览**: 即时查看颜色组合效果
- **精确输入**: 支持十六进制颜色代码直接输入

### 🤖 智能推荐模式
- **基于色彩理论**: 使用互补色、类似色、三色组、分裂互补等专业配色方案
- **智能评分算法**: 综合考虑对比度、饱和度、亮度等因素推荐最佳配色
- **一键应用**: 点击推荐即可应用到渐变
- **配色原理说明**: 了解每种推荐背后的色彩理论

### 🎯 快捷操作
- **交换颜色**: 快速交换主色和次色
- **智能随机**: 基于色彩和谐理论生成随机配色
- **完全随机**: 生成完全随机的颜色组合

## 功能特性

- **实时预览**: 修改颜色时即时查看渐变效果更新
- **双色彩系统**: 选择两种主色,自动生成平滑过渡
- **智能配色推荐**: 基于色彩理论推荐最佳颜色组合
- **交互式色轮**: 直观的颜色选择体验
- **API 集成**: 通过 REST API 程序化生成渐变
- **SVG 导出**: 下载高质量 SVG 文件
- **响应式设计**: 完美适配桌面和移动设备
- **色彩理论支持**: 互补色、类似色、三色组、分裂互补等

## 快速开始

### 开发环境

运行 Next.js 开发服务器:

```bash
npm run dev
# 或使用其他包管理器
```

在浏览器中打开 [http://localhost:3000](http://localhost:3000) 查看结果。

你可以通过修改 `app/page.tsx` 来编辑页面,页面会自动更新。

### 测试色彩模块

我们提供了专门的测试页面来验证色彩算法的正确性:

```bash
# 启动开发服务器后访问
http://localhost:3000/test
```

测试页面包含:
- 自动测试套件(颜色转换、色彩和谐、对比度计算、智能推荐)
- 色彩和谐演示
- 智能推荐演示
- 算法说明文档

### 预览

在 Cloudflare 运行时本地预览应用:

```bash
npm run preview
```

### 部署

部署应用到 Cloudflare:

```bash
npm run deploy
```

## 自定义域名

部署后的应用可通过以下地址访问:

**gbg.nuclearrockstone.xyz**

配置你的 DNS 和 Cloudflare 设置(添加相应的 CNAME/A 记录并将域名路由到 Cloudflare 部署)。

## API 使用

使用 REST API 程序化生成渐变:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_5135FF&colors=hex_FF5828&width=800&height=600
```

### 参数:
- `colors`: 带有 `hex_` 前缀的十六进制颜色(例如 `hex_5135FF` 表示紫色)
- `width`: 图像宽度(像素,范围 100-2000)
- `height`: 图像高度(像素,范围 100-2000)

### API 响应

API 返回 SVG 格式的渐变图像,可直接嵌入网页或下载使用。

## 色彩算法

### 色彩和谐类型

我们实现了以下色彩和谐算法:

| 类型 | 角度关系 | 视觉效果 |
|------|----------|----------|
| 互补色 (Complementary) | 180° | 对比强烈,视觉冲击力强 |
| 类似色 (Analogous) | ±30° | 和谐统一,视觉舒适 |
| 三色组 (Triadic) | 120° | 色彩丰富,平衡感强 |
| 分裂互补 (Split-Complementary) | 150°/210° | 对比适中,既有冲击力又和谐 |
| 四色组 (Tetradic) | 90°间隔 | 色彩丰富,适合复杂设计 |
| 单色 (Monochromatic) | 0° | 同一色相,专业简洁 |

### 智能推荐算法

推荐算法基于以下评分标准:

1. **对比度评分 (30分)**: 4.5-7之间为最佳可读范围
2. **饱和度评分 (20分)**: 30-80为视觉舒适范围
3. **亮度评分 (20分)**: 30-70为视觉舒适范围
4. **和谐类型加权 (15分)**: 根据应用场景调整权重

总分越高,推荐优先级越高。

## 项目结构

```
src/
├── app/                    # Next.js 应用路由
│   ├── api/               # API 路由
│   ├── test/              # 测试页面
│   ├── globals.css        # 全局样式
│   ├── layout.tsx         # 根布局
│   └── page.tsx           # 主页面
├── components/            # React 组件
│   ├── ui/               # UI 基础组件
│   ├── ColorWheel.tsx    # 色轮组件
│   ├── ColorRecommendation.tsx  # 颜色推荐组件
│   └── ColorPicker.tsx   # 色彩选择器(整合组件)
├── hooks/                # 自定义 Hooks
│   └── useGradientGenerator.tsx  # 渐变生成逻辑
├── lib/                  # 工具函数
│   ├── services/        # 服务层
│   ├── __tests__/       # 测试文件
│   ├── colorUtils.ts    # 色彩工具函数
│   ├── constants.ts     # 常量定义
│   └── utils.ts         # 通用工具
└── ...
```

## 技术栈

- **框架**: Next.js 15 + React 19
- **语言**: TypeScript
- **样式**: Tailwind CSS 4
- **UI 组件**: Radix UI + 自定义组件
- **部署**: Cloudflare Pages
- **构建**: OpenNext

## 浏览器兼容性

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 开发计划

- [x] 交互式色轮组件
- [x] 智能配色推荐算法
- [x] 色彩和谐理论支持
- [x] 测试页面
- [ ] 保存/加载配色方案
- [ ] 更多渐变类型(线性、径向、角度)
- [ ] 导出更多格式(PNG、JPG)
- [ ] 预设模板库扩展

## 了解更多

要了解更多关于 Next.js 的信息,请查看以下资源:

- [Next.js 文档](https://nextjs.org/docs) - 了解 Next.js 功能和 API
- [学习 Next.js](https://nextjs.org/learn) - 交互式 Next.js 教程

你可以查看 [Next.js GitHub 仓库](https://github.com/vercel/next.js) - 欢迎提供反馈和贡献!

## 许可证

MIT License
