# Decap CMS 后台管理指南

本项目已集成 [Decap CMS](https://decapcms.org/)（原 Netlify CMS），提供可视化的后台管理界面，无需修改代码即可管理导航网站内容。

---

## 目录结构

```
.
├── admin/                  # Decap CMS 后台
│   ├── index.html          # CMS 入口页面
│   └── config.yml          # CMS 配置文件
├── content/                # CMS 管理的内容文件
│   ├── sites/              # 每个网址一个 JSON 文件
│   │   ├── dribbble.json
│   │   ├── behance.json
│   │   └── ...
│   └── categories.json     # 分类结构配置
├── data/                   # 前端使用的合并数据（自动生成）
│   ├── sites.json          # 中文版导航数据
│   └── sites_en.json       # 英文版导航数据
├── scripts/
│   └── build-data.js       # 数据合并脚本
├── .github/workflows/
│   └── build-data.yml      # GitHub Actions 自动构建
├── assets/
│   └── js/
│       └── nav-render.js   # 前端数据渲染引擎
├── cn/index.html           # 中文首页（数据驱动）
└── en/index.html           # 英文首页（数据驱动）
```

## 数据流程

```
CMS 后台编辑 → content/sites/*.json → GitHub Actions → data/sites.json → 前页面动态渲染
```

1. 在 `/admin/` 后台新增/编辑/删除网址条目
2. CMS 将每个条目保存为 `content/sites/` 下的独立 JSON 文件
3. GitHub Actions 自动将所有 JSON 合并为 `data/sites.json`
4. 前端页面通过 `nav-render.js` 加载 `data/sites.json` 并动态渲染

## 访问后台

部署后，访问以下地址进入 CMS 后台：

```
https://你的域名/admin/
```

首次访问需要通过 GitHub OAuth 登录认证。

## 认证配置

Decap CMS 需要OAuth认证才能连接 GitHub 仓库。以下是三种可选方案：

### 方案一：Netlify OAuth（推荐，最简单）

即使你的网站部署在 GitHub Pages 上，也可以使用 Netlify 作为 OAuth 提供商。

1. 注册 [Netlify](https://app.netlify.com/) 账号
2. 点击 "New site from Git"，选择你的 GitHub 仓库 `imhardcore/nav`
3. 部署设置可以保持默认（不需要实际部署，只需要关联仓库）
4. 进入站点设置 → Site details，记下你的站点 URL
5. 进入 Site settings → Domain management，确保有一个域名
6. `admin/config.yml` 中的配置已经是 Netlify OAuth 模式：
   ```yaml
   backend:
     name: github
     repo: imhardcore/nav
     branch: master
     base_url: https://api.netlify.com
     auth_endpoint: auth
   ```

### 方案二：Git Gateway（适用于 Netlify 部署）

如果你将网站部署在 Netlify 上（而非 GitHub Pages），可以使用更简单的 Git Gateway：

1. 在 Netlify 站点设置中开启 Identity 服务
2. 启用 Git Gateway
3. 修改 `admin/config.yml`：
   ```yaml
   backend:
     name: git-gateway
     branch: master
   ```
4. 取消 `admin/index.html` 中 Netlify Identity Widget 的注释

### 方案三：自建 OAuth 代理

如果你不想使用 Netlify，可以自建 OAuth 代理：

1. 参考 [Decap CMS OAuth 文档](https://decapcms.org/docs/github-backend/) 创建 GitHub OAuth App
2. 部署一个 OAuth 代理服务（如使用 Cloudflare Workers、Vercel 等）
3. 修改 `admin/config.yml`：
   ```yaml
   backend:
     name: github
     repo: imhardcore/nav
     branch: master
     base_url: https://你的代理地址
     auth_endpoint: api/auth
   ```

## 使用方法

### 添加新网址

1. 进入 CMS 后台 → 「网址导航」
2. 点击「添加网址」
3. 填写信息：
   - **名称**：网站名称（如 Dribbble）
   - **网址**：完整 URL（如 https://dribbble.com/）
   - **描述**：网站简介
   - **Logo**：上传或选择网站 Logo 图片
   - **分类**：选择所属分类
   - **排序**：数字越小越靠前
4. 点击「保存」即可发布

### 编辑网址

1. 在列表中点击要编辑的网址
2. 修改内容后保存

### 删除网址

1. 在列表中找到要删除的网址
2. 点击删除按钮

### 管理分类

1. 进入 CMS 后台 → 「分类管理」
2. 可以添加、编辑、删除分类
3. 支持父子层级关系（父级分组 + 子分类）

## 本地开发

### 运行本地 CMS 服务器

```bash
# 安装 decap-server
npx decap-server

# 在项目根目录启动一个静态服务器
npx http-server -p 8080
```

然后访问 `http://localhost:8080/admin/` 即可使用本地 CMS。

`admin/config.yml` 中已配置 `local_backend: true`，在本地运行时会自动连接本地代理。

### 手动构建数据文件

如果需要在本地测试数据合并：

```bash
node scripts/build-data.js
```

这会将 `content/sites/` 下的所有 JSON 文件合并为 `data/sites.json`。

## 启用编辑工作流（可选）

如果需要审核流程（草稿 → 审核 → 发布），取消 `admin/config.yml` 中的注释：

```yaml
publish_mode: editorial_workflow
```

启用后，CMS 中的内容需要经过审核才能发布到主分支。

## 注意事项

- `data/sites.json` 是自动生成的文件，请勿手动编辑
- `cn/index_original.html` 和 `en/index_original.html` 是原始版本的备份
- Logo 图片尺寸建议为 120×120px，存放在 `assets/images/logos/` 目录
- GitHub Actions 工作流在 `content/sites/` 或 `content/categories.json` 变更时自动触发
