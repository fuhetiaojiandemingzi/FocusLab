# FocusLab · 专注训练

一个纯前端、零依赖的专注训练 PWA：番茄钟、呼吸放松、舒尔特方格、序列记忆、抑制控制与视觉追踪训练。
所有数据保存在浏览器本地（localStorage），不联网、不上传，可安装到桌面/手机离线使用。

## 在线预览

- Netlify：https://deft-eclair-9e8bd2.netlify.app
- GitHub Pages：（部署后替换为你的地址）

## 本地运行

```bash
# 任选其一
python -m http.server 8080        # 然后打开 http://localhost:8080
npx serve .
```

> 直接双击 `index.html` 也能用大部分功能，但 Service Worker 离线缓存需要 http/https 环境。

## 部署到 GitHub Pages

1. 在 GitHub 新建一个**空仓库**（不要勾选 README）。
2. 在本目录执行：

   ```bash
   git remote add origin https://github.com/<用户名>/<仓库名>.git
   git push -u origin main
   ```

3. 打开仓库 → **Settings → Pages → Source** 选择 **GitHub Actions**。
4. 首次推送会触发 `.github/workflows/pages.yml`，发布完成后地址为
   `https://<用户名>.github.io/<仓库名>/`。

## 目录说明

| 文件 | 说明 |
| --- | --- |
| `index.html` | 入口页面 |
| `styles.css` | 全部样式 |
| `app.js` | 全部逻辑（无第三方依赖） |
| `sw.js` | Service Worker，离线缓存 |
| `manifest.json` | PWA 清单（可安装、独立窗口） |
| `icons/` | 应用图标 180/192/512 |
| `_headers` | Netlify 缓存/响应头配置，GitHub Pages 会忽略该文件，保留不影响使用 |