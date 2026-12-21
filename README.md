# GitHub 仓库维护状态悬浮徽章

[![version](https://img.shields.io/badge/version-3.6.0-blue)](https://github.com/boyliuxiaopeng/Floating-GitHub-repo-maintenance-badge/blob/main/Floating%20GitHub%20repo%20maintenance%20badge.js)
[![license](https://img.shields.io/badge/license-GPL--3.0--or--later-green)](./LICENSE)

> 作用：访问 GitHub 仓库时，在页面右下角固定显示活跃/停更状态及具体天数。辅助我们快速判断该仓库是否活跃，值得浏览。<br>
> widget & booster: Displays a fixed badge in the bottom-right corner of GitHub repositories showing active/inactive status and exact days since the last update.This helps us quickly determine whether the repository is active and worth exploring.

---

## 预览效果
<p align="center">
  <img src="./Screenshot/2026-12-19_05-59-26.png" width="48%" alt="活跃状态预览">
  &nbsp;
  <img src="./Screenshot/2026-12-19_06-00-19.png" width="48%" alt="停更状态预览">
</p>


## 主要功能

- **实时状态徽章**：访问 GitHub 仓库页面时，在右下角固定展示仓库的维护状态（活跃 / 停更）及距离上次更新的具体天数。
- **智能过滤非仓库页面**：匹配 `https://github.com/*/*`，并自动跳过 `settings`、`notifications`、`explore`、`marketplace`、`pulls`、`issues`、`sponsors`、`topics`、`trending`、`collections`、`events`、`organizations`、`orgs`、`users`、`search`、`features`、`enterprise`、`login`、`pricing` 等非仓库路径，减少无效显示。
- **轻量加载**：在 `document-idle` 阶段运行，尽量不干扰仓库页面的正常加载。
- **位置记忆 / 快捷交互**：支持记录悬浮徽章位置（徽章双击回到默认位置右下角）、按住徽章可拖动释放页面任意位置、下拉菜单可自定义时间周期。

## 安装方式

1. 安装用户脚本管理器扩展（如 Tampermonkey / 篡改猴、Violentmonkey / 暴力猴）。
2. 前往脚本安装页面点击安装：[Floating-GitHub-repo-maintenance-badge](https://greasyfork.org/zh-CN/scripts/611821-floating-github-repo-maintenance-badge)。
3. 打开任意 GitHub 仓库页面即可在右下角看到悬浮徽章。

## 基本信息

- **作者**：[暖色浮余生](https://greasyfork.org/users/82488)
- **开源协议**：GNU General Public License v3.0（`GPL-3.0-or-later`）
- **源码 / 反馈**：[油猴页](https://greasyfork.org/zh-CN/scripts/611821-floating-github-repo-maintenance-badge)、[Github](https://github.com/boyliuxiaopeng/Floating-GitHub-repo-maintenance-badge/issues)

---

## English

### Features

- **Maintenance Status Badge**: Displays a fixed badge in the bottom-right corner of GitHub repository pages showing active/inactive status and the exact number of days since the last update.
- **Non-repository page filtering**: Matches `https://github.com/*/*` while skipping system and utility paths such as `settings`, `notifications`, `explore`, `marketplace`, `pulls`, `issues`, `sponsors`, `topics`, `trending`, `collections`, `events`, `organizations`, `orgs`, `users`, `search`, `features`, `enterprise`, `login`, and `pricing`.
- **Lightweight Loading**: Runs at `document-idle` to avoid interfering with initial page rendering.
- **Position Memory and Quick Actions**: Supports saving the position of the floating badge (double-tap the badge to return it to its default position in the lower-right corner); hold the badge to drag it to any location on the page; the drop-down menu allows you to customize the time interval.

### Installation

1. Install a userscript manager extension (e.g., Tampermonkey or Violentmonkey).
2. Install the script from: [Floating-GitHub-repo-maintenance-badge](https://greasyfork.org/zh-CN/scripts/611821-floating-github-repo-maintenance-badge).
3. Visit any GitHub repository to view the floating badge in the bottom-right corner.

### Info

- **Author**: [暖色浮余生](https://greasyfork.org/users/82488)
- **License**: GNU General Public License v3.0 (`GPL-3.0-or-later`)
- **Repository/Issue**: [油猴页](https://greasyfork.org/zh-CN/scripts/611821-floating-github-repo-maintenance-badge)、[Github](https://github.com/boyliuxiaopeng/Simple-scrolling/issues)

