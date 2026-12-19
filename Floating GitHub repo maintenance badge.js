// ==UserScript==
// @name         Floating GitHub repo maintenance badge
// @name:en      Floating GitHub repo maintenance badge
// @name:zh-CN   GitHub 仓库维护状态悬浮徽章
// @version      3.5.0
// @namespace    https://greasyfork.org/users/82488
// @description  Displays a fixed badge in the bottom-right corner of GitHub repositories showing active/inactive status and exact days since the last update
// @description:en  Displays a fixed badge in the bottom-right corner of GitHub repositories showing active/inactive status and exact days since the last update
// @description:zh-CN 访问 GitHub 仓库时，在页面右下角固定显示活跃/停更状态及具体天数
// @author       暖色浮余生
// @match        https://github.com/*/*
// @website      https://github.com/boyliuxiaopeng/Floating-GitHub-repo-maintenance-badge
// @icon         none
// @grant        GM_registerMenuCommand
// @grant        GM_getValue
// @grant        GM_setValue
// @run-at       document-idle
// @license      GPL-3.0-or-later
// ==/UserScript==

(function () {
    'use strict';

    console.log('[GH维护徽章 v3.2] 脚本已启动');

    const BADGE_ID = 'gh-maint-float-badge';
    const POS_KEY = 'gh_maint_badge_pos';

    const EXCLUDED = new Set([
        'settings', 'notifications', 'explore', 'marketplace', 'pulls',
        'issues', 'sponsors', 'topics', 'trending', 'collections', 'events',
        'organizations', 'orgs', 'users', 'search', 'features', 'enterprise', 'login', 'pricing'
    ]);

    const cfg = {
        enabled: GM_getValue('enabled', true),
        greenDays: Number(GM_getValue('greenDays', 90)) || 90,
        yellowDays: Number(GM_getValue('yellowDays', 180)) || 180,
        redDays: Number(GM_getValue('redDays', 365)) || 365
    };

    // ===== 1. 注册油猴下拉菜单 =====
    GM_registerMenuCommand(`① 显示状态徽章（当前：${cfg.enabled ? '开' : '关'}）`, () => {
        GM_setValue('enabled', !cfg.enabled);
        location.reload();
    });

    GM_registerMenuCommand(`② 修改时间（绿）：≤ ${cfg.greenDays} 天`, () => {
        const val = parseInt(prompt('绿色（活跃）最大天数：', cfg.greenDays), 10);
        if (!isNaN(val) && val > 0) {
            GM_setValue('greenDays', val);
            location.reload();
        }
    });

    GM_registerMenuCommand(`③ 修改时间（黄）：≤ ${cfg.yellowDays} 天`, () => {
        const val = parseInt(prompt('黄色（较缓）最大天数：', cfg.yellowDays), 10);
        if (!isNaN(val) && val > 0) {
            GM_setValue('yellowDays', val);
            location.reload();
        }
    });

    GM_registerMenuCommand(`④ 修改时间（红）：≥ ${cfg.redDays} 天`, () => {
        const val = parseInt(prompt('红色（停更）起始天数：', cfg.redDays), 10);
        if (!isNaN(val) && val > 0) {
            GM_setValue('redDays', val);
            location.reload();
        }
    });

    GM_registerMenuCommand('⑤ 重新加载当前页', () => {
        location.reload();
    });

    // ===== 2. 悬浮徽章与拖动记忆 =====
    function getRepo() {
        const p = location.pathname.split('/').filter(Boolean);
        if (p.length < 2 || EXCLUDED.has(p[0].toLowerCase())) return null;
        return `${p[0]}/${p[1]}`;
    }

    function applyPos(el) {
        try {
            const raw = localStorage.getItem(POS_KEY);
            if (raw) {
                const pos = JSON.parse(raw);
                const maxL = Math.max(0, window.innerWidth - 140);
                const maxT = Math.max(0, window.innerHeight - 40);
                el.style.left = `${Math.min(Math.max(0, pos.left), maxL)}px`;
                el.style.top = `${Math.min(Math.max(0, pos.top), maxT)}px`;
                el.style.right = 'auto';
                el.style.bottom = 'auto';
                return;
            }
        } catch (e) {}
        el.style.right = '20px';
        el.style.bottom = '20px';
    }

    function bindDrag(el) {
        let dragging = false, ox = 0, oy = 0;
        el.addEventListener('mousedown', (e) => {
            if (e.button !== 0) return;
            dragging = true;
            const r = el.getBoundingClientRect();
            ox = e.clientX - r.left;
            oy = e.clientY - r.top;
            el.style.left = `${r.left}px`;
            el.style.top = `${r.top}px`;
            el.style.right = 'auto';
            el.style.bottom = 'auto';
            el.style.cursor = 'grabbing';
            e.preventDefault();
        });
        window.addEventListener('mousemove', (e) => {
            if (!dragging) return;
            el.style.left = `${Math.min(Math.max(0, e.clientX - ox), window.innerWidth - el.offsetWidth)}px`;
            el.style.top = `${Math.min(Math.max(0, e.clientY - oy), window.innerHeight - el.offsetHeight)}px`;
        });
        window.addEventListener('mouseup', () => {
            if (!dragging) return;
            dragging = false;
            el.style.cursor = 'grab';
            const r = el.getBoundingClientRect();
            try { localStorage.setItem(POS_KEY, JSON.stringify({ left: r.left, top: r.top })); } catch (e) {}
        });
        el.addEventListener('dblclick', () => {
            try { localStorage.removeItem(POS_KEY); } catch (e) {}
            el.style.left = 'auto';
            el.style.top = 'auto';
            el.style.right = '20px';
            el.style.bottom = '20px';
        });
    }

    function drawBadge(text, bg, color, border, tip) {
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
                border-radius: 999px !important;
                box-shadow: 0 4px 12px rgba(0,0,0,0.2) !important;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
                cursor: grab !important;
                user-select: none !important;
            `;
            document.body.appendChild(el);
            applyPos(el);
            bindDrag(el);
        }
        el.textContent = text;
        el.title = `${tip}\n（按住拖动保存位置，双击恢复右下角）`;
        el.style.setProperty('background', bg, 'important');
        el.style.setProperty('color', color, 'important');
        el.style.setProperty('border', `1px solid ${border}`, 'important');
    }

    function findLatestTime() {
        const els = document.querySelectorAll('relative-time[datetime]');
        let latest = null;
        for (const el of els) {
            const d = new Date(el.getAttribute('datetime'));
            if (!isNaN(d.getTime()) && (!latest || d > latest)) latest = d;
        }
        return latest;
    }

    function update() {
        if (!cfg.enabled) return;
        const repo = getRepo();
        if (!repo) {
            const old = document.getElementById(BADGE_ID);
            if (old) old.remove();
            return;
        }

        const latest = findLatestTime();
        if (!latest) {
            if (!document.getElementById(BADGE_ID)) {
                drawBadge('⏳ 读取中...', '#f6f8fa', '#57606a', '#d0d7de', repo);
            }
            return;
        }

        const days = Math.floor((Date.now() - latest) / 86400000);
        const dateStr = latest.toISOString().split('T')[0];
        const tip = `仓库: ${repo}\n最新动态: ${dateStr}\n距今: ${days} 天\n阈值: 绿≤${cfg.greenDays} / 黄≤${cfg.yellowDays} / 红≥${cfg.redDays}`;

        if (days <= cfg.greenDays) {
            drawBadge(`🟢 活跃 (${days === 0 ? '今天' : days + '天前'})`, '#dafbe1', '#1a7f37', '#4ac26b', tip);
        } else if (days <= cfg.yellowDays) {
            drawBadge(`🟡 较缓 (${days}天前)`, '#fff8c5', '#9a6700', '#d4a72c', tip);
        } else if (days < cfg.redDays) {
            drawBadge(`🟠 偏久未更 (${days}天前)`, '#fff1e5', '#bc4c00', '#fb8f44', tip);
        } else {
            drawBadge(`🔴 停更 (${(days / 365).toFixed(1)}年前)`, '#ffebe9', '#cf222e', '#ff8182', tip);
        }
    }

    update();
    setInterval(update, 1500);
})();
