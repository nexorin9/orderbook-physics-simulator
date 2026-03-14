# Change Log

## v1.0.0 (2026-03-14)

### Initial Release

- 实现订单簿数据到粒子物理系统的转换
- 支持实时/历史/离线三种数据模式
- 实现粒子物理模拟系统（重力、阻尼、相互作用）
- 基于 Three.js 的 WebGL 可视化渲染
- 支持 Polygon.io API 获取真实市场数据
- 完整的用户交互控制面板
- 离线演示模式（无需 API Key）

### Features

- **粒子系统**: 使用 InstancedMesh 批量渲染大量粒子
- **物理模拟**: 实现重力、阻尼、粒子间相互作用等力模型
- **数据可视化**: 价格→Y轴位置，成交量→粒子大小
- **买卖分区**: 蓝色（买单）/红色（卖单）颜色编码
- **流动性集群检测**: 相邻订单合并为"能量云"粒子
- **异常检测**: 检测速度突变、位置跳跃等异常行为
- **交互控制**: 播放/暂停、重置、速度调节、参数调整

### Technical Details

- TypeScript + Three.js 架构
- 模块化设计：config, polygon, data, models, physics, renderer, visualizers, ui
- 支持 GitHub Pages 部署
- MIT License 开源

## Development

- Task 15: 完成所有功能测试和验证
- Task 16: 创建部署配置（LICENSE, .nojekyll, DEPLOYMENT.md）
- Task 17: 发布前清理和文档完善
