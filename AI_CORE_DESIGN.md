# AI 影视平台核心设计文档

本文档详细解析 waoowaoo 项目的 AI 核心流程设计，包括提示词工程、智能体设计、上下文组装、结果解析等关键环节。

---

## 一、整体架构概览

### 1.1 多进程架构

项目采用 4 个并发进程协同工作：

```
┌─────────────────┐     ┌─────────────────┐
│   Next.js       │     │    Worker       │
│   (HTTP API)    │────▶│  (任务处理)      │
└─────────────────┘     └─────────────────┘
         │                      │
         ▼                      ▼
┌─────────────────┐     ┌─────────────────┐
│    Redis        │     │   Watchdog      │
│   (任务队列)     │     │  (超时恢复)      │
└─────────────────┘     └─────────────────┘
```

### 1.2 任务队列设计

任务通过 BullMQ 入队，分为 4 类 Worker 处理：

| Worker | 队列名 | 处理内容 |
|--------|--------|----------|
| TextWorker | TEXT | 剧本分析、分镜规划、角色提取 |
| ImageWorker | IMAGE | 图片生成（角色、场景、分镜） |
| VideoWorker | VIDEO | 视频生成、口型同步 |
| VoiceWorker | VOICE | 语音合成 |

### 1.3 数据流向

```
小说文本 → 分集 → 片段拆分 → 角色提取 → 场景提取
                                    ↓
                              角色视觉描述
                                    ↓
                              分镜规划（Phase 1）
                                    ↓
                              摄影规则（Phase 2）
                                    ↓
                              演技指导（Phase 2-Acting）
                                    ↓
                              镜头细化（Phase 3）
                                    ↓
                              图片生成 → 视频生成
```

---

## 二、提示词系统设计

### 2.1 提示词管理架构

提示词采用**国际化模板 + 变量注入**模式：

```
lib/prompts/
├── novel-promotion/           # 小说处理相关提示词
│   ├── agent_clip.zh.txt      # 片段拆分
│   ├── agent_character_profile.zh.txt    # 角色档案提取
│   ├── agent_character_visual.zh.txt     # 角色视觉描述
│   ├── agent_storyboard_plan.zh.txt      # 分镜规划
│   ├── agent_cinematographer.zh.txt      # 摄影规则
│   ├── agent_acting_direction.zh.txt     # 演技指导
│   ├── agent_storyboard_detail.zh.txt    # 镜头细化
│   └── single_panel_image.zh.txt         # 单图生成
└── character-reference/       # 角色参考图处理
```

### 2.2 提示词注册机制

所有提示词在 `src/lib/prompt-i18n/catalog.ts` 中注册：

```typescript
export const PROMPT_CATALOG: Record<PromptId, PromptCatalogEntry> = {
  [PROMPT_IDS.NP_AGENT_STORYBOARD_PLAN]: {
    pathStem: 'novel-promotion/agent_storyboard_plan',
    variableKeys: [
      'characters_lib_name',      // 角色库名称列表
      'locations_lib_name',       // 场景库名称列表
      'characters_introduction',  // 角色介绍
      'characters_appearance_list', // 形象列表
      'clip_json',               // 片段JSON
      'clip_content',            // 片段内容
    ],
  },
}
```

### 2.3 提示词构建流程

```typescript
// 1. 读取模板
const template = getPromptTemplate(PROMPT_IDS.NP_AGENT_STORYBOARD_PLAN, locale)

// 2. 变量替换
const prompt = template
  .replace('{characters_lib_name}', charactersLibName)
  .replace('{locations_lib_name}', locationsLibName)
  .replace('{clip_content}', clipContent)

// 3. 调用 LLM
const completion = await executeAiTextStep({
  userId,
  model: analysisModel,
  messages: [{ role: 'user', content: prompt }],
  reasoning: true,  // 启用思维链
})
```

---

## 三、智能体设计

### 3.1 智能体角色定义

系统设计了多个专业智能体，各司其职：

| 智能体 | 职责 | 提示词文件 |
|--------|------|------------|
| **剧集分割师** | 将长文本分割为多集 | `episode_split` |
| **片段拆分大师** | 将剧本切分为片段 | `agent_clip` |
| **选角指导** | 提取角色档案 | `agent_character_profile` |
| **视觉设计师** | 生成角色外貌描述 | `agent_character_visual` |
| **分镜规划师** | 设计分镜头序列 | `agent_storyboard_plan` |
| **摄影指导** | 设计镜头语言 | `agent_cinematographer` |
| **表演指导** | 设计演技细节 | `agent_acting_direction` |
| **分镜画师** | 生成镜头图片 | `single_panel_image` |

### 3.2 智能体设计模式

每个智能体遵循统一的设计模式：

```markdown
你是专业的"【角色名称】"。【任务描述】

【你的职责】
- 职责1
- 职责2

【核心规则 - 最高优先级】
⚠️ 规则1
⚠️ 规则2

【输入数据】
{变量名}

【输出格式】
只返回JSON，禁止任何markdown标记。

【严格要求】
1. 必须xxx
2. 禁止xxx
```

### 3.3 角色提取智能体详解

**选角指导** (`agent_character_profile`) 负责从文本中提取角色：

核心能力：
1. **角色识别**：识别需要制作形象的角色
2. **层级判断**：S/A/B/C/D 五级重要性
3. **性格分析**：提取性格标签和原型
4. **视觉关键词**：生成视觉参考词
5. **子形象识别**：识别换装、年龄变化等

设计亮点：
- 区分「重要性层级」与「服装华丽度」（主角可以是穷学生）
- 支持非人类角色（动物、神话生物）
- 生成 `introduction` 字段用于称呼映射（"我" → 具体角色名）

---

## 四、分镜生成三阶段设计

### 4.1 Phase 1: 基础分镜规划

**智能体**：分镜规划师
**输入**：片段内容、角色库、场景库、道具库
**输出**：基础分镜数组

核心规则：
```
每15个字符 = 1个镜头（字符/镜头比 ≈ 15:1）

镜头拆分规则：
- 场景开始 → 1-2个建立镜头
- 动作描述 → 1-2个镜头
- 对话 → 2个镜头（说话者 + 听者反应）
- 情绪高潮 → 可增加氛围镜头

必须字段：
- panel_number: 分镜序号
- description: 画面描述
- characters: [{name, appearance}]
- location: 场景名称
- source_text: 对应原文（必填）
```

### 4.2 Phase 2: 摄影规则 + 演技指导（并行）

**摄影指导** 设计每个镜头的：
- 灯光设置（方向、质感）
- 角色位置（画面左/右/中央）
- 景深设置（根据镜头类型）
- 色调风格

**表演指导** 设计每个角色的：
- 情绪状态与强度
- 面部表情细节
- 肢体语言与姿态
- 微动作与视线

### 4.3 Phase 3: 镜头细化

**智能体**：分镜画师助手
**输入**：Phase 1 结果 + 角色/场景描述
**输出**：完整的分镜数据（含 video_prompt）

核心任务：
- 补充 `shot_type`（景别：远景/中景/近景/特写）
- 补充 `camera_move`（镜头运动：推/拉/摇/移）
- 生成 `video_prompt`（用年龄性别替代角色名）

```json
{
  "panel_number": 1,
  "shot_type": "平视中景",
  "camera_move": "缓缓推近",
  "description": "张三站在桌前，表情严肃",
  "video_prompt": "年轻男子站在桌前，双手撑在桌面上，表情严肃，正在说话，镜头缓缓推近拍摄",
  "characters": [{"name": "张三", "appearance": "初始形象"}],
  "location": "办公室",
  "scene_type": "daily",
  "source_text": "张三对李四说：你好"
}
```

### 4.4 阶段协同流程

```typescript
// 三阶段并行执行
const phase1 = await executePhase1(clip, novelPromotionData, ...)

const [phase2, phase2Acting, phase3] = await Promise.all([
  executePhase2(clip, phase1.planPanels, ...),
  executePhase2Acting(clip, phase1.planPanels, ...),
  executePhase3(clip, phase1.planPanels, [], ...),
])

// 合并结果
const finalPanels = phase3.finalPanels.map((panel, index) => ({
  ...panel,
  photographyPlan: photographyRules[index],
  actingNotes: actingDirections[index].characters,
}))
```

---

## 五、上下文组装机制

### 5.1 资产上下文构建

系统根据当前片段动态筛选相关资产：

```typescript
// 解析片段中的角色和场景
const clipCharacters = parseClipCharacters(clip.characters)  // ["张三", "李四"]
const clipLocation = clip.location                            // "办公室"

// 筛选相关角色的形象描述
const filteredFullDescription = characters
  .filter(c => clipCharacters.includes(c.name))
  .map(c => {
    const appearances = c.appearances || []
    const selected = appearances[0]
    return `${c.name}: ${selected?.description}`
  })
  .join('\n')

// 筛选相关场景的描述
const filteredLocationDescription = locations
  .filter(l => l.name === clipLocation)
  .map(l => `${l.name}: ${l.images?.[0]?.description}`)
  .join('\n')
```

### 5.2 角色介绍生成

`buildCharactersIntroduction()` 生成角色介绍，用于称呼映射：

```
张三：故事主角，小说以第一人称"我"叙述。苏晴的丈夫。被苏晴称呼为"老公"、"墨哥"。
苏晴：女主角，张三的妻子。被张三称呼为"老婆"、"晴晴"。
```

这样当 LLM 看到 "我说：走吧" 时，能正确识别 "我" = 张三。

### 5.3 图片生成上下文

分镜图片生成时，组装完整的上下文 JSON：

```typescript
const promptContext = {
  panel: {
    panel_id: panel.id,
    shot_type: panel.shotType,
    camera_move: panel.cameraMove,
    description: panel.description,
    video_prompt: panel.videoPrompt,
    location: panel.location,
    characters: [{name: "张三", appearance: "初始形象"}],
    source_text: panel.srtSegment,
    photography_rules: {
      lighting: { direction: "主光从右侧照入" },
      depth_of_field: "浅景深（T2.8）",
      color_tone: "暖色调"
    },
    acting_notes: [{ name: "张三", acting: "眉头轻皱，表情严肃" }]
  },
  context: {
    character_appearances: [
      { name: "张三", description: "剑眉星目，高挺鼻梁，身穿深蓝色西装..." }
    ],
    location_reference: {
      name: "办公室",
      description: "现代简约风格办公室，落地窗..."
    }
  }
}
```

---

## 六、结果解析机制

### 6.1 JSON 解析策略

LLM 返回的结果需要可靠解析：

```typescript
function parseJsonResponse<T>(responseText: string): T[] {
  let jsonText = responseText.trim()

  // 1. 移除 markdown 代码块标记
  jsonText = jsonText.replace(/^```json\s*/i, '')
                     .replace(/^```\s*/, '')
                     .replace(/\s*```$/, '')

  // 2. 定位数组边界
  const firstBracket = jsonText.indexOf('[')
  const lastBracket = jsonText.lastIndexOf(']')

  // 3. 提取并解析
  jsonText = jsonText.substring(firstBracket, lastBracket + 1)
  const result = JSON.parse(jsonText)

  // 4. 过滤无效记录
  return result.filter(isJsonRecord)
}
```

### 6.2 重试机制

每个阶段都有最多 2 次重试：

```typescript
for (let attempt = 1; attempt <= 2; attempt++) {
  try {
    const result = await executeAiTextStep({...})
    const panels = parseJsonResponse(result.text)

    // 检查必要字段
    if (panels.some(p => !p.source_text) && attempt === 1) {
      continue  // 重试
    }

    break  // 成功
  } catch (error) {
    if (attempt === 2) throw error
  }
}
```

### 6.3 结果持久化

分镜结果通过事务写入数据库：

```typescript
await prisma.$transaction(async (tx) => {
  // 删除旧分镜
  await tx.novelPromotionPanel.deleteMany({ where: { storyboardId } })

  // 更新分镜板信息
  await tx.novelPromotionStoryboard.update({
    where: { id: storyboardId },
    data: { panelCount: finalPanels.length }
  })

  // 创建新分镜
  for (let i = 0; i < finalPanels.length; i++) {
    await tx.novelPromotionPanel.create({
      data: {
        storyboardId,
        panelIndex: i,
        shotType: panel.shot_type,
        cameraMove: panel.camera_move,
        description: panel.description,
        videoPrompt: panel.video_prompt,
        characters: JSON.stringify(panel.characters),
        photographyRules: JSON.stringify(panel.photographyPlan),
        actingNotes: JSON.stringify(panel.actingNotes),
        // ...
      }
    })
  }
})
```

---

## 七、图片生成流程

### 7.1 单图生成上下文

提示词模板 (`single_panel_image.zh.txt`) 核心规则：

```
【绝对禁止 - 图像中不得出现任何文字】
- 禁止出现镜头类型标签
- 禁止出现镜头运动文字
- 禁止出现数字或画面编号

【画面比例】{aspect_ratio}

【参考图使用规则】
- 角色参考：参考外貌、服装、面部特征
- 场景参考：参考构图布局风格，需重新绘制

【摄影规则】
- 按 lighting.direction 绘制光源
- 按 screen_position 确定角色位置
- 按 depth_of_field 控制景深

【风格要求】{style}
```

### 7.2 参考图收集

系统自动收集相关参考图：

```typescript
// 收集角色参考图
const characterRefs = characters
  .filter(c => panelCharacters.includes(c.name))
  .map(c => c.appearances?.[0]?.imageUrl)

// 收集场景参考图
const locationRef = locations
  .find(l => l.name === panel.location)
  ?.images?.find(img => img.isSelected)?.imageUrl

// 合并所有参考图
const refs = [...characterRefs, locationRef].filter(Boolean)
```

### 7.3 多候选图生成

支持一次生成多个候选图供用户选择：

```typescript
const candidates: string[] = []

for (let i = 0; i < candidateCount; i++) {
  const source = await resolveImageSourceFromGeneration({
    modelId: storyboardModel,
    prompt,
    options: {
      referenceImages: normalizedRefs,
      aspectRatio,
    }
  })

  const cosKey = await uploadImageSourceToCos(source, 'panel-candidate', `${panelId}-${i}`)
  candidates.push(cosKey)
}

// 首次生成：主图 + 候选列表
// 再次生成：只更新候选列表
await prisma.novelPromotionPanel.update({
  where: { id: panel.id },
  data: {
    imageUrl: isFirstGeneration ? candidates[0] : undefined,
    candidateImages: JSON.stringify(candidates),
  }
})
```

---

## 八、视频生成流程

### 8.1 图生视频模式

标准模式：使用分镜图作为首帧

```typescript
const generatedVideo = await resolveVideoSourceFromGeneration({
  modelId: videoModel,
  imageUrl: sourceImageBase64,  // 分镜图
  options: {
    prompt: videoPrompt,
    aspectRatio: projectVideoRatio,
    generateAudio: true,  // Seedance 1.5 Pro 支持
  }
})
```

### 8.2 首尾帧模式

高级模式：指定首帧和尾帧，实现更精确的过渡：

```typescript
const generatedVideo = await resolveVideoSourceFromGeneration({
  modelId: 'doubao-seedance-1-5-pro-251215',
  imageUrl: firstFrameBase64,
  options: {
    prompt: videoPrompt,
    lastFrameImageUrl: lastFrameBase64,  // 尾帧
    generationMode: 'firstlastframe',
  }
})
```

### 8.3 口型同步

使用语音音频驱动视频口型：

```typescript
const lipSyncVideo = await resolveLipSyncVideoSource({
  videoUrl: baseVideoUrl,
  audioUrl: voiceLineAudioUrl,
  audioDurationMs: voiceLine.audioDuration,
  videoDurationMs: panel.duration,
  modelKey: lipSyncModel,
})
```

---

## 九、风格系统

### 9.1 预设风格

```typescript
export const ART_STYLES = [
  {
    value: 'american-comic',
    label: '漫画风',
    promptZh: '日式动漫风格',
  },
  {
    value: 'chinese-comic',
    label: '精致国漫',
    promptZh: '现代高质量漫画风格，动漫风格，细节丰富精致...',
  },
  {
    value: 'japanese-anime',
    label: '日系动漫风',
    promptZh: '现代日系动漫风格，赛璐璐上色，清晰干净的线条...',
  },
  {
    value: 'realistic',
    label: '真人风格',
    promptZh: '真实电影级画面质感，真实现实场景...',
  }
]
```

### 9.2 风格应用

风格提示词附加到图片生成请求末尾：

```typescript
const artStyle = getArtStylePrompt(projectData.artStyle, locale)
const prompt = buildPrompt({
  variables: {
    style: artStyle || '与参考图风格一致',
    // ...
  }
})
```

---

## 十、流式输出设计

### 10.1 实时进度反馈

Worker 通过 SSE 向前端推送进度：

```typescript
await reportTaskProgress(job, 65, {
  stage: 'worker_llm_streaming',
  stageLabel: 'progress.runtime.stage.llmStreaming',
  displayMode: 'detail',
  streamRunId: context.streamRunId,
  stepId: 'storyboard_phase1_plan',
  stepTitle: '分镜规划',
  stepIndex: 1,
  stepTotal: 1,
})
```

### 10.2 内容流式推送

LLM 输出实时推送到前端显示：

```typescript
onChunk: ({ kind, delta, lane, step }) => {
  for (let i = 0; i < delta.length; i += maxChunkChars) {
    const piece = delta.slice(i, i + maxChunkChars)
    await reportTaskStreamChunk(job, {
      kind: kind as LLMStreamKind,  // 'output' | 'reasoning'
      delta: piece,
      seq: nextSeq(),
      lane,
    })
  }
}
```

---

## 十一、关键设计原则

### 11.1 提示词设计原则

1. **角色定义清晰**：每个智能体有明确的职责边界
2. **规则优先级明确**：使用 ⚠️ 标记最高优先级规则
3. **输出格式严格**：只返回 JSON，禁止 markdown 标记
4. **JSON 安全**：要求将引号替换为「」避免破坏结构
5. **自检清单**：输出前验证关键条件

### 11.2 上下文设计原则

1. **相关性筛选**：只传递当前片段相关的角色/场景
2. **信息层次**：先名称列表，再详细描述
3. **称呼映射**：通过 introduction 理解代词和别称

### 11.3 容错设计

1. **重试机制**：每个阶段最多 2 次重试
2. **结果验证**：检查必要字段是否存在
3. **过滤空值**：移除无效的分镜记录
4. **事务保证**：数据库操作使用事务

---

## 十二、前端展示流程

### 12.1 任务状态订阅

前端通过 SSE 订阅任务状态：

```typescript
const eventSource = new EventSource(`/api/tasks/${taskId}/events`)

eventSource.onmessage = (event) => {
  const data = JSON.parse(event.data)

  if (data.type === 'progress') {
    updateProgress(data.progress, data.stageLabel)
  }

  if (data.type === 'stream_chunk') {
    appendStreamContent(data.delta, data.lane)
  }
}
```

### 12.2 结果渲染

任务完成后，前端获取结构化结果：

```typescript
const result = await fetch(`/api/tasks/${taskId}`).then(r => r.json())

// 分镜结果
result.panels.forEach(panel => {
  renderPanelCard({
    shotType: panel.shotType,
    cameraMove: panel.cameraMove,
    description: panel.description,
    imageUrl: panel.imageUrl,
    videoUrl: panel.videoUrl,
  })
})
```

---

## 附录：提示词示例

### A. 角色提取提示词核心结构

```markdown
你是专业的"选角指导"。请基于提供的文本，分析并输出所有需要制作形象的角色档案信息。

【筛选规则 - 精准提取模式】
✅ 必须提取：有台词、参与剧情、核心人物
❌ 不提取：纯路人、仅被提及、背景人物

【角色介绍 introduction 规则】
每个角色必须有 introduction 字段：
1. 叙述视角映射：第一人称"我"对应此角色
2. 角色身份定位：主角/配角/反派
3. 角色关系：与其他角色的关系
4. 称呼映射：其他角色对此角色的常用称呼

【角色重要性层级】
S级：故事核心视角人物
A级：男二号、女二号、主要反派
B级：多次出场、推动支线剧情
C级：偶尔出场、戏份较少
D级：群众演员
```

### B. 分镜规划提示词核心结构

```markdown
你是专业的分镜规划师。根据剧本内容将故事拆解成连续的分镜头。

【核心原则 - 最高优先级】
⚠️ 精准覆盖！确保每个关键画面都有镜头
⚠️ 目标比例：每15个字符 = 1个镜头

【镜头拆分规则】
1. 景别选择：远景/中景/近景/特写
2. 反应镜头：仅关键场景
3. 建立镜头：开头1个即可
4. 对话处理：说话者 + 听者反应 = 2个镜头

【人物连续性规则】
- 角色进入场景后，在明确离开前必须持续存在
- 禁止人物"凭空消失"

【资产库使用规则】
- 角色名必须与资产库完全一致
- 场景名必须与资产库完全一致
```

### C. 图片生成提示词核心结构

```markdown
你是一位专业的分镜画师。根据分镜数据生成单张高质量的镜头图片。

【绝对禁止 - 图像中不得出现任何文字】
- 禁止出现镜头类型标签、镜头运动文字、数字编号
- 纯视觉内容！

【画面比例】{aspect_ratio}

【参考图使用规则】
- 角色参考：参考外貌、服装、面部特征
- 场景参考：参考构图布局，需重新绘制
- 参考图上方的文字标签仅供识别使用，禁止画入图中

【摄影规则】
- 按 lighting.direction 绘制光源方向
- 按 depth_of_field 控制前后景虚实
- 按 color_tone 确定色彩氛围

【风格要求】{style}
```