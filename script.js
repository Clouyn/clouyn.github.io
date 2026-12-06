const VERSION = "1.4.0";
const YEAR = new Date().getFullYear().toString();

/* 移动端不恢复上次的滚动位置，保证每次进入都从顶部开始 */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

(function () {
    'use strict';

    const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isNarrow = () => window.matchMedia('(max-width: 900px)').matches;
    const elementOf = node => (node instanceof Element ? node : null);
    const readUrl = el => (el.getAttribute('data-url') || '').trim();

    /* ---------- [data-url] 卡片 ---------- */
    function prepareCards() {
        document.querySelectorAll('[data-url]').forEach(card => {
            if (!card.hasAttribute('tabindex')) card.tabIndex = 0;
            if (!card.hasAttribute('role')) card.setAttribute('role', 'link');
        });
    }

    document.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0) return;
        const target = elementOf(event.target);
        if (!target || target.closest('a[href], button')) return; // 让真实链接自己处理
        const card = target.closest('[data-url]');                // 只响应最内层卡片
        if (!card) return;
        const url = readUrl(card);
        if (!url) return;
        event.preventDefault();
        window.location.href = url;
    });

    document.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        const target = elementOf(event.target);
        if (!target || !target.matches('[data-url]')) return;
        const url = readUrl(target);
        if (!url) return;
        event.preventDefault();
        window.location.href = url;
    });

    /* ---------- 入场动画（节奏与曲线保持原样） ---------- */
    function settle(el) {
        el.classList.add('is-ready');
        el.style.removeProperty('animation');
    }

    function runEntrance() {
        const items = document.querySelectorAll('.enter');

        if (reduceMotion()) {
            items.forEach(settle);
            return;
        }

        items.forEach((el, index) => {
            if (el.classList.contains('is-ready')) return;
            const animation = el.classList.contains('panel') ? 'block_wave' : 'wave';
            el.style.animation = `${animation} .7s cubic-bezier(.2, .6, 0, 1) ${index * .01}s forwards`;

            const onEnd = event => {
                if (event.target !== el) return; // 忽略子元素冒泡上来的 animationend
                el.removeEventListener('animationend', onEnd);
                settle(el);
            };
            el.addEventListener('animationend', onEnd);
        });

        // 兜底：后台标签页会暂停动画，animationend 可能迟迟不来
        setTimeout(() => {
            document.querySelectorAll('.enter:not(.is-ready)').forEach(settle);
        }, 1500);
    }

    /* ---------- 移动端从页面顶部开始 ---------- */
    function resetScroll() {
        if (!isNarrow()) return;
        if (!window.scrollY && !document.documentElement.scrollTop) return;
        // html 上开了 scroll-behavior: smooth，这里临时关掉，瞬时回到顶部
        const root = document.documentElement;
        const prev = root.style.scrollBehavior;
        root.style.scrollBehavior = 'auto';
        window.scrollTo(0, 0);
        root.style.scrollBehavior = prev;
    }

    /* ---------- 静态文本 ---------- */
    function fillStaticText() {
        const year = document.getElementById('year');
        if (year) year.textContent = YEAR;
        const version = document.getElementById('version');
        if (version) version.textContent = VERSION;
    }

    function init() {
        prepareCards();
        fillStaticText();
        resetScroll();
    }

    function start() {
        resetScroll();
        runEntrance();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }

    // bfcache 返回时不会触发 load，这里补一次
    window.addEventListener('pageshow', event => {
        if (event.persisted) resetScroll();
    });

    if (document.readyState === 'complete') {
        requestAnimationFrame(start);
    } else {
        window.addEventListener('load', start, { once: true });
    }
})();
