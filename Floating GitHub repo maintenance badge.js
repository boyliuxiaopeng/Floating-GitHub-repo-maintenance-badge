// ==UserScript==
// @name         Floating GitHub repo maintenance badge
// @name:en      Floating GitHub repo maintenance badge
// @name:zh-CN   GitHub 仓库维护状态悬浮徽章
// @version      2.1.0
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

    const BADGE_ID = 'gh-maint-float-badge-v32';
    const POS_STORAGE_KEY = 'gh_maint_badge_pos_v32';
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

    function loadPosition() {
        try {
            const raw = localStorage.getItem(POS_STORAGE_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (typeof parsed.left === 'number' && typeof parsed.top === 'number' &&
                !isNaN(parsed.left) && !isNaN(parsed.top)) {
                return parsed;
            }
        } catch {}
        return null;
    }

    function savePosition(left, top) {
        try {
            localStorage.setItem(POS_STORAGE_KEY, JSON.stringify({ left, top }));
        } catch {}
    }

    function clearPosition() {
        try {
            localStorage.removeItem(POS_STORAGE_KEY);
        } catch {}
    }

    function applyPosition(el) {
        const pos = loadPosition();
        if (pos) {
            const maxLeft = Math.max(0, window.innerWidth - 140);
            const maxTop = Math.max(0, window.innerHeight - 40);
            el.style.left = `${Math.min(Math.max(0, pos.left), maxLeft)}px`;
            el.style.top = `${Math.min(Math.max(0, pos.top), maxTop)}px`;
            el.style.right = 'auto';
            el.style.bottom = 'auto';
        } else {
            el.style.left = 'auto';
            el.style.top = 'auto';
            el.style.right = '20px';
            el.style.bottom = '20px';
        }
    }

    function makeDraggable(el) {
        let isDragging = false;
        let offsetX = 0;
        let offsetY = 0;

        el.addEventListener('mousedown', (e) => {
            if (e.button !== 0) return;
            isDragging = true;
            const rect = el.getBoundingClientRect();
            offsetX = e.clientX - rect.left;
            offsetY = e.clientY - rect.top;

            el.style.left = `${rect.left}px`;
            el.style.top = `${rect.top}px`;
            el.style.right = 'auto';
            el.style.bottom = 'auto';
            el.style.cursor = 'grabbing';
            e.preventDefault();
        });

        window.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            const maxLeft = Math.max(0, window.innerWidth - el.offsetWidth);
            const maxTop = Math.max(0, window.innerHeight - el.offsetHeight);
            el.style.left = `${Math.min(Math.max(0, e.clientX - offsetX), maxLeft)}px`;
            el.style.top = `${Math.min(Math.max(0, e.clientY - offsetY), maxTop)}px`;
        });

        window.addEventListener('mouseup', () => {
            if (!isDragging) return;
            isDragging = false;
            el.style.cursor = 'grab';
            const rect = el.getBoundingClientRect();
            savePosition(rect.left, rect.top);
        });

        el.addEventListener('dblclick', () => {
            clearPosition();
            applyPosition(el);
        });

        window.addEventListener('resize', () => {
            if (loadPosition()) applyPosition(el);
        });
    }

    function showFloatBadge(text, bg, color, border, title = '') {
        let el = document.getElementById(BADGE_ID);
        if (!el) {
            el = document.createElement('div');
            el.id = BADGE_ID;
            el.style.cssText = `
                position: fixed !important;
                z-index: 2147483647 !important;
                padding: 6px 12px !important;
                font-size: 13px !important;
                font-weight: 600 !important;
                line-height: 1.4 !important;
                border-radius: 999px !important;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2) !important;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
                cursor: grab !important;
                user-select: none !important;
                display: block !important;
                visibility: visible !important;
                opacity: 1 !important;
            `;
            document.body.appendChild(el);
            applyPosition(el);
            makeDraggable(el);
        }
        el.textContent = text;
        el.title = `${title}\n\n（按住可拖动，双击恢复右下角）`;
        el.style.setProperty('background', bg, 'important');
        el.style.setProperty('color', color, 'important');
        el.style.setProperty('border', `1px solid ${border}`, 'important');
    }

    function extractLatestDateFromDOM() {
        const timeEls = document.querySelectorAll('relative-time[datetime]');
        let latest = null;
        for (const el of timeEls) {
            const dt = el.getAttribute('datetime');
            if (!dt) continue;
            const d = new Date(dt);
            if (!isNaN(d.getTime()) && (!latest || d > latest)) {
                latest = d;
            }
        }
        return latest;
    }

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
    let isFetching = false;

    async function checkRepo() {
        const repo = getRepoInfo();
        if (!repo) {
            const old = document.getElementById(BADGE_ID);
            if (old) old.remove();
            lastRepo = '';
            return;
        }

        const isArchived = !!document.querySelector('#repository-container-header .Label--attention, .flash-warn');
        const archivedText = document.body.innerText.includes('This repository has been archived by the owner');
        if (archivedText && isArchived) {
            showFloatBadge('📦 已归档', '#eaeef2', '#57606a', '#afb8c1', `仓库 ${repo} 已被作者归档只读`);
            lastRepo = repo;
            return;
        }

        let latestDate = extractLatestDateFromDOM();
        if (!latestDate && repo !== lastRepo && !isFetching) {
            isFetching = true;
            showFloatBadge('⏳ 读取更新中...', '#f6f8fa', '#57606a', '#d0d7de', `正在解析 ${repo}`);
            latestDate = await fetchLatestDateFromHTML(repo);
            isFetching = false;
        }

        if (!latestDate) {
            if (!document.getElementById(BADGE_ID)) {
                showFloatBadge('⚪ 未获取到时间', '#f6f8fa', '#57606a', '#d0d7de', `当前页面未检测到时间戳: ${repo}`);
            }
            return;
        }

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
