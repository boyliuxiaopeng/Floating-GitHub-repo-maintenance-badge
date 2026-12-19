// ==UserScript==
// @name         Floating GitHub repo maintenance badge
// @name:en      Floating GitHub repo maintenance badge
// @name:zh-CN   GitHub 仓库维护状态悬浮徽章
// @version      1.0.0
// @namespace    https://greasyfork.org/users/82488
// @description  Displays a fixed badge in the bottom-right corner of GitHub repositories showing active/inactive status and exact days since the last update
// @description:en  Displays a fixed badge in the bottom-right corner of GitHub repositories showing active/inactive status and exact days since the last update
// @description:zh-CN 访问 GitHub 仓库时，在页面右下角固定显示活跃/停更状态及具体天数
// @author       暖色浮余生
// @match        hhttps://github.com/*/*
// @website      none
// @icon         none
// @grant        none
// @run-at       document-idle
// @license      GNU GPLv3
// ==/UserScript==


(function () {
    'use strict';

    const BADGE_ID = 'gh-maint-float-badge';
    const EXCLUDED_PATHS = new Set([
        'settings', 'notifications', 'explore', 'marketplace', 'pulls',
        'issues', 'sponsors', 'topics', 'trending', 'collections', 'events',
        'organizations', 'orgs', 'users', 'search', 'features', 'enterprise', 'login', 'pricing'
    ]);

    function getRepoInfo() {
        const parts = window.location.pathname.split('/').filter(Boolean);
        if (parts.length < 2) return null;
        if (EXCLUDED_PATHS.has(parts[0].toLowerCase())) return null;
        return `${parts[0]}/${parts[1]}`;
    }

    function showFloatBadge(text, bg, color, border, title = '') {
        let el = document.getElementById(BADGE_ID);
        if (!el) {
            el = document.createElement('div');
            el.id = BADGE_ID;
            document.body.appendChild(el);
        }
        el.textContent = text;
        el.title = title;
        el.style.cssText = `
            position: fixed;
            right: 20px;
            bottom: 20px;
            z-index: 999999;
            padding: 6px 12px;
            font-size: 13px;
            font-weight: 600;
            line-height: 1.4;
            border-radius: 999px;
            background: ${bg};
            color: ${color};
            border: 1px solid ${border};
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            cursor: default;
            user-select: none;
        `;
    }

    let lastRepo = '';
    async function checkRepo() {
        const repo = getRepoInfo();
        if (!repo) {
            const old = document.getElementById(BADGE_ID);
            if (old) old.remove();
            lastRepo = '';
            return;
        }
        if (repo === lastRepo && document.getElementById(BADGE_ID)) return;
        lastRepo = repo;

        // 先显示加载中，立刻验证脚本是否已成功注入运行
        showFloatBadge('⏳ 正在检测维护状态...', '#f6f8fa', '#57606a', '#d0d7de');

        try {
            const res = await fetch(`https://api.github.com/repos/${repo}`);
            if (!res.ok) {
                showFloatBadge(
                    `⚠️ API受限 (${res.status})`,
                    '#fff8c5', '#9a6700', '#d4a72c',
                    res.status === 403 ? '每小时 60 次未登录 API 配额已满，请稍后再试' : `HTTP ${res.status}`
                );
                return;
            }
            const data = await res.json();
            if (data.archived) {
                showFloatBadge('📦 已归档', '#eaeef2', '#57606a', '#afb8c1', `最后推送: ${data.pushed_at.split('T')[0]}`);
                return;
            }

            const pushedDate = new Date(data.pushed_at);
            const diffDays = Math.floor((Date.now() - pushedDate) / 86400000);
            const dateStr = pushedDate.toISOString().split('T')[0];
            const tip = `仓库: ${repo}\n最后推送: ${dateStr}\n距今: ${diffDays} 天`;

            if (diffDays <= 90) {
                showFloatBadge(`🟢 活跃 (${diffDays === 0 ? '今天' : diffDays + '天前'})`, '#dafbe1', '#1a7f37', '#4ac26b', tip);
            } else if (diffDays <= 180) {
                showFloatBadge(`🔵 较缓 (${diffDays}天前)`, '#ddf4ff', '#0969da', '#54aeff', tip);
            } else if (diffDays <= 365) {
                showFloatBadge(`🟡 半年未更 (${diffDays}天前)`, '#fff8c5', '#9a6700', '#d4a72c', tip);
            } else {
                const years = (diffDays / 365).toFixed(1);
                showFloatBadge(`🔴 停更 (${years}年前)`, '#ffebe9', '#cf222e', '#ff8182', tip);
            }
        } catch (err) {
            showFloatBadge('❌ 网络/代理请求失败', '#ffebe9', '#cf222e', '#ff8182', String(err));
        }
    }

    checkRepo();
    setInterval(checkRepo, 1500);
})();
