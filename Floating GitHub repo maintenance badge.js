// ==UserScript==
// @name         Floating GitHub repo maintenance badge
// @name:en      Floating GitHub repo maintenance badge
// @name:zh-CN   GitHub 仓库维护状态悬浮徽章
// @version      2.0.0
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

    // 尝试从当前页面直接提取最新的 commit 时间
    function extractLatestDateFromDOM() {
        const timeEls = document.querySelectorAll('relative-time[datetime]');
        let latest = null;
        for (const el of timeEls) {
            const dt = el.getAttribute('datetime');
            if (!dt) continue;
            const d = new Date(dt);
            if (!isNaN(d.getTime())) {
                if (!latest || d > latest) latest = d;
            }
        }
        return latest;
    }

    // 备用：如果当前不在仓库首页（比如在 Issues/PR 页面），直接请求仓库首页 HTML 解析时间（不走 API，无限流）
    async function fetchLatestDateFromHTML(repo) {
        try {
            const res = await fetch(`https://github.com/${repo}`, { credentials: 'include' });
            if (!res.ok) return null;
            const html = await res.text();
            const matches = [...html.matchAll(/datetime="(\d{4}-\d{2}-\d{2}T[\d:.]+Z)"/g)];
            let latest = null;
            for (const m of matches) {
                const d = new Date(m[1]);
                if (!isNaN(d.getTime()) && (!latest || d > latest)) {
                    latest = d;
                }
            }
            return latest;
        } catch {
            return null;
        }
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

        // 先检查是否已归档
        const isArchived = !!document.querySelector('#repository-container-header .Label--attention, .flash-warn');
        const archivedText = document.body.innerText.includes('This repository has been archived by the owner');

        if (archivedText && isArchived) {
            showFloatBadge('📦 已归档', '#eaeef2', '#57606a', '#afb8c1', `仓库 ${repo} 已被作者归档只读`);
            lastRepo = repo;
            return;
        }

        // 优先从当前页面 DOM 提取
        let latestDate = extractLatestDateFromDOM();

        // 如果不在首页且没找到时间，则后台静默拉取首页 HTML
        if (!latestDate && repo !== lastRepo) {
            lastRepo = repo;
            latestDate = await fetchLatestDateFromHTML(repo);
        }

        if (!latestDate) return;
        lastRepo = repo;

        const diffDays = Math.floor((Date.now() - latestDate) / 86400000);
        const dateStr = latestDate.toISOString().split('T')[0];
        const tip = `仓库: ${repo}\n页面检测到最新动态: ${dateStr}\n距今: ${diffDays} 天`;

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
    }

    checkRepo();
    setInterval(checkRepo, 1500);
})();
