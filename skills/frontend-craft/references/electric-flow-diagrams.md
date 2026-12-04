# 流程图电流图规范（Electric Current Flow Diagrams）

当界面需要展示**流程图、Agent 编排链路、任务执行流水线、审批流、数据血缘或系统拓扑**时，默认制作为**电流图（Electric Current Diagram）**：通过“底层静轨 + 上层定向流动电流脉冲 + 节点状态联动”，让用户一眼识别方向、当前活跃通路、阻塞点与断路故障。

## 核心视觉结构（三层模型）

1. **底层静轨（Base Track）**：低对比度、平滑圆角折线或贝塞尔曲线（`stroke-width: 1.5–2px`），表达完整拓扑连接与未通电路径，不抢主体视觉。
2. **上层电流脉冲（Current Pulse）**：叠加在同一路径 `<path>` 之上的流动光束，使用 `stroke-dasharray`（短脉冲 + 长间隔）配合 CSS `@keyframes` 动画驱动 `stroke-dashoffset` 由上游流向下游，配克制发光或线性渐变拖尾，直观传达“能量/数据正在流经此处”。
3. **语义化节点（Status Nodes）**：节点边框、状态徽章与电流状态严格联动，并在节点内明确展示名称、关键状态与必要摘要（如耗时、产出数或错误原因）。

## 电流状态与语义映射

状态必须同时由**文字/图标 + 颜色 + 流动形态**共同表达，禁止只靠颜色或只靠动画区分：

| 通路 / 节点状态 | 电流表现 | 节点与语义补充 |
| --- | --- | --- |
| **执行中 / 活跃通路（Running / Active）** | 主色高对比电流脉冲匀速定向流动（建议周期 `1.2s–2.0s`），可选轻度渐变拖尾 | 节点高亮边框 + “执行中”状态标（如 `el-tag` / 微呼吸指示点） |
| **已完成通路（Completed）** | 稳定通电实线（高可读低噪，可用极慢微弱维持脉冲或纯静态实线，避免整图过度闪烁） | 节点带完成图标（Check）与已耗时/产出摘要 |
| **等待决策 / 挂起（Waiting / Pending Human）** | 琥珀色慢速脉冲并在入口处停驻/断开，强调“待人工放行” | 节点突出待确认提示与直达动作入口（如“审批/继续”） |
| **失败 / 熔断（Failed / Error）** | 红色静轨 + 故障点断路标识，**下游通路立即断电恢复待机静轨** | 节点标明错误原因与“重试/查看日志”入口 |
| **未触发 / 待机（Idle / Skipped）** | 低对比度虚线静轨，无电流动画 | 节点降低不透明度但不低于可读对比度 |

## 最小实现选型（按需求选最轻方案）

严格遵循**最小实现、最优效果**，不为静态或轻量流程展示引入重型图引擎：

- **方案 A：原生 SVG + CSS `@keyframes`（默认首选）**
  - **适用**：只读流程图、Agent 执行步骤链路、审批节点图、拓扑概览、嵌入详情页/抽屉的流程可视化。
  - **优势**：零额外第三方依赖、包体极小、渲染稳定、易于与 Element Plus Token（`--el-color-primary` 等）无缝联动。
  - **要点**：使用平滑正交路径（SmoothStep）或三次贝塞尔曲线（`C`）；若路径长度差异大，可通过 `pathLength="100"` 标准化 SVG 路径坐标（`stroke-dasharray: 18 82`，动画从 `100` 到 `0`），**无需编写复杂 JS 去测 `getTotalLength()`**，天然统一所有连线脉冲速度！
- **方案 B：Vue Flow（`@vue-flow/core`）Custom Edge**
  - **适用**：用户明确需要画布平移、缩放、小地图、拖拽编排或大规模交互式工作流节点图。
  - **要点**：基于 `getSmoothStepPath` / `getBezierPath` 编写单一 `ElectricEdge.vue`（底层 `<BaseEdge>` 静轨 + 上层脉冲 `<path>`），节点内操作控件沿用 Element Plus（`el-tag`、`el-button`、`el-popover`）。

## 最小实现参考骨架（SVG `pathLength="100"` 零补丁写法）

```svg
<svg class="electric-flow" viewBox="0 0 720 180" role="img" aria-label="任务执行流程图">
  <defs>
    <marker id="flow-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="currentColor" />
    </marker>
  </defs>
  <!-- 1. 底层静轨 -->
  <path class="flow-track" d="M 120 90 C 180 90, 200 90, 260 90" fill="none" marker-end="url(#flow-arrow)" />
  <!-- 2. 上层电流脉冲（仅活跃通路渲染，pathLength 统一坐标系） -->
  <path class="flow-pulse is-active" d="M 120 90 C 180 90, 200 90, 260 90" pathLength="100" fill="none" />
</svg>
```

```css
.flow-track {
  stroke: var(--el-border-color-darker, #cbd5e1);
  stroke-width: 2;
  color: var(--el-border-color-darker, #cbd5e1);
}
.flow-pulse.is-active {
  stroke: var(--el-color-primary, #409eff);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-dasharray: 22 78;
  animation: electric-current 1.6s linear infinite;
  /* 克制光晕：仅用于活跃边，避免全图大量 blur */
  filter: drop-shadow(0 0 3px color-mix(in srgb, var(--el-color-primary, #409eff) 65%, transparent));
}
@keyframes electric-current {
  from { stroke-dashoffset: 100; }
  to   { stroke-dashoffset: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .flow-pulse.is-active {
    animation: none;
    stroke-dasharray: none;
    filter: none;
  }
}
```

## 交互、性能与无障碍红线

- **点击与键盘可达**：每个流程节点可点击与键盘 Tab 聚焦（原生 `<button>` 或带 `tabindex="0"` 的语义按钮），选中后在 `el-drawer` 或相邻详情栏展示该节点输入、输出、耗时与错误堆栈，不把大段日志塞进节点方框里撑破画布。
- **限制发光与动画密度**：只对当前活跃或聚焦路径启用电流动画与轻度光晕；同屏超过 20 条活跃边时移除 `filter: drop-shadow`，改用双层不同透明度/宽度的描边（宽底柔光层 + 窄芯高亮层）保障 60fps 流畅渲染。
- **减少动态效果降级**：`prefers-reduced-motion: reduce` 下必须停止电流位移，但保留高对比实线、方向箭头与文字状态标，确保链路状态仍完全可读。
- **暗浅主题自适应**：电流色、底轨色与节点底色绑定 `--el-*` 语义 Token，避免浅色模式下用刺眼荧光色或低对比度青色导致线条看不清。

## 本轮走查示例

活跃节点连线有清晰稳定的定向电流脉冲 → 故障节点发生熔断时下游电流停止 → 开启 `prefers-reduced-motion` 后动画停止且状态与方向仍清晰 → 点击/Tab 聚焦任意节点可在抽屉/侧栏查看详情，无画布溢出或掉帧。
