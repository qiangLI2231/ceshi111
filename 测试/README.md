# 隐藏天赋测试

纯静态单页心理测试：40 道题、5 道看图题、14 种天赋、六维能力图和短板建议。

## 项目结构

```text
index.html              源文件（单文件，CSS/JS/SVG 全部内联）
scripts/build.mjs       构建脚本：校验内容并生成 dist
scripts/serve.mjs       本地预览服务器
dist/                   构建产物（发布这个目录）
隐藏天赋测试.html        中文名兼容备份，内容与 index.html 相同
```

## 构建

无需安装依赖，直接运行：

```bash
node scripts/build.mjs
```

如果本机有 npm，也可以运行：

```bash
npm run build
```

构建会做这些事：

- 校验 40 道题、5 道看图题、14 种天赋、6 个维度、8 位密码格等关键内容
- 生成 `dist/index.html`
- 生成 `dist/build-info.json`（构建时间、文件大小、SHA-256）
- 生成 `dist/.nojekyll`，方便 GitHub Pages 直接发布

## 本地预览

```bash
node scripts/serve.mjs
```

打开 `http://127.0.0.1:4173/`。也可以通过 `PORT=8080 node scripts/serve.mjs` 改端口。

## 发布

- 构建命令：`node scripts/build.mjs`
- 发布目录：`dist`
- 入口文件：`dist/index.html`
- 需要发布的文件：`dist/` 目录下的内容
- 依赖服务：无

项目已附带 `netlify.toml` 和 `vercel.json`，Netlify / Vercel 会自动使用上述构建命令和发布目录。Cloudflare Pages 或 GitHub Pages 也可以直接发布 `dist/`。

## 说明

登录是纯前端数字门槛，不具备真正的安全防护。如果需要对内容做访问控制，需要使用平台级密码保护、Cloudflare Access 或服务端鉴权。
