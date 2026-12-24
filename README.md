# 营销与 IT 知识闪卡

一个手机优先的静态闪卡网页，按方向和等级逐层学习：

- 方向：营销 / 商贸增长 / IT
- 等级：初级 / 中级 / 高级
- 内容：词卡 + 常见问题短答案
- 领域：可按细分领域筛选
- 模式：按顺序看 / 随机抽取
- 点击卡片翻面

初期不做账号、不记学习进度、不需要后端和数据库。后面如果要做考试、错题本、学习记录，再接后端。

## 当前词包

| 词包 | 状态 | 内容 |
| --- | --- | --- |
| 营销 · 初级 | 已填充 | 40 张词卡 + 12 个问答 |
| 营销 · 中级 | 已填充 | 35 张词卡 + 16 个问答 |
| 营销 · 高级 | 已填充 | 24 张词卡 + 12 个问答 |
| IT · 初级 | 已填充 | 48 张词卡 + 16 个问答 |
| IT · 中级 | 已填充 | 40 张词卡 + 20 个问答 |
| IT · 高级 | 已填充 | 32 张词卡 + 16 个问答 |
| 商贸增长 · 初级 | 已填充 | 40 张词卡 + 16 个问答 |
| 商贸增长 · 中级 | 已填充 | 40 张词卡 + 16 个问答 |
| 商贸增长 · 高级 | 已填充 | 28 张词卡 + 16 个问答 |

## 领域分类

营销方向：

- 投放广告
- SEO与内容
- 电商与DTC
- B2B获客
- 社媒与品牌
- 数据分析
- 增长与产品
- CRM与留存

商贸增长方向：

- 外贸
- 跨境电商
- 运营营销
- 市场
- 商业分析
- 数据分析
- 独立站运营
- 社媒运营

IT 方向：

- 数据结构
- 计算机组成
- 操作系统
- 计算机网络
- 数据库
- Web与云
- AI人工智能
- 软件工程与安全

其中数据结构、计算机组成、操作系统、计算机网络对应考研 408 四大件。

## 文件结构

```text
.
├── index.html
├── styles.css
├── app.js
└── data/
    ├── packs.json                         # 词包目录
    └── packs/
        ├── marketing-beginner.json        # 营销初级
        ├── marketing-intermediate.json    # 营销中级
        ├── marketing-advanced.json        # 营销高级
        ├── it-beginner.json               # IT 初级
        ├── it-intermediate.json           # IT 中级
        ├── it-advanced.json               # IT 高级
```

## 怎么补充词包

打开对应等级的 JSON 文件，把内容加到 `cards` 或 `questions` 数组里。

词卡格式：

```json
{
  "id": "m-example",
  "category": "marketing",
  "domain": "ads",
  "domainName": "投放广告",
  "term": "EXAMPLE",
  "full": "Example Full Name",
  "zh": "中文意思",
  "desc": "用一两句话解释它是什么、为什么重要。",
  "example": "给一个公式或实际例子。"
}
```

问答格式：

```json
{
  "id": "m-intermediate-q01",
  "domain": "ads",
  "domainName": "投放广告",
  "question": "这里写常见问题？",
  "answer": "这里写短答案。",
  "detail": "这里写一句补充说明或记忆钩子。"
}
```

补充完成后，把该词包的 `status` 从 `planned` 改成 `ready`，并同步更新 `data/packs.json` 里的 `cardCount` 和 `questionCount`。

提交到 GitHub 后，GitHub Pages 会自动发布新版本。

## 用 GitHub Pages 发布

1. 把本仓库推到 GitHub。
2. 打开仓库的 **Settings → Pages**。
3. Source 选择 **Deploy from a branch**。
4. Branch 选择 `main`，目录选择 `/ (root)`。
5. 保存后等待发布，GitHub 会给出访问链接。

手机浏览器打开链接后，可以添加到主屏幕，像 App 一样使用。

## 本地预览

页面会读取 JSON 词包，本地不要直接双击 HTML，建议在项目目录运行：

```bash
python3 -m http.server 8000
```

然后打开 `http://localhost:8000`。

## 后续升级方向

- 中级 / 高级词包继续扩充
- 考试模式：选择题、判断题、填空题
- 错题本和复习提醒
- 账号系统和跨设备学习进度
- 后端管理词库，而不是手动改 JSON
