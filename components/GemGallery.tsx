"use client";
import { useEffect, useRef } from 'react';

export type GalleryItem = { src: string; thumb?: string; label: string; alt: string; width?: number; height?: number };

/**
 * Clickable gems with the lightbox from the approved preview: the image lifts
 * out of its slot, controls sit in a fixed bottom row whatever the image
 * height, and closing settles it back into the same slot.
 */
export function GemGallery({ items, variant }: { items: GalleryItem[]; variant: 'peek' | 'grid' }) {
    const rootRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        const overlay = root.querySelector<HTMLElement>('.gem-overlay')!;
        const backdrop = root.querySelector<HTMLElement>('.gem-backdrop')!;
        const controls = root.querySelector<HTMLElement>('.gem-controls')!;
        const img = root.querySelector<HTMLImageElement>('.gem-stage img')!;
        const closeBtn = root.querySelector<HTMLButtonElement>('#gem-close')!;
        const prevBtn = root.querySelector<HTMLButtonElement>('#gem-prev')!;
        const nextBtn = root.querySelector<HTMLButtonElement>('#gem-next')!;
        const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-gem]'));
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let index = 0;
        let state: 'closed' | 'opening' | 'open' | 'closing' = 'closed';
        let animations: Animation[] = [];
        let navAnim: Animation | null = null;
        let imgAnim: Animation | null = null;

        const fullSrc = (btn: HTMLButtonElement) => btn.querySelector('img')!.getAttribute('data-full')!;
        function markAway() {
            buttons.forEach((btn, i) => btn.classList.toggle('is-away', state !== 'closed' && i === index));
        }
        function show(i: number, dir?: number) {
            index = (i + buttons.length) % buttons.length;
            const pic = buttons[index].querySelector('img')!;
            img.src = fullSrc(buttons[index]);
            img.alt = pic.alt;
            markAway();
            [index - 1, index + 1].forEach((n) => {
                const pre = new Image();
                pre.src = fullSrc(buttons[(n + buttons.length) % buttons.length]);
            });
            if (dir && state === 'open' && !reduceMotion.matches) {
                navAnim?.cancel();
                navAnim = img.animate(
                    [{ opacity: 0, transform: `translateX(${dir * 16}px)` }, { opacity: 1, transform: 'translateX(0)' }],
                    { duration: 260, easing: 'cubic-bezier(.22,.9,.24,1)' },
                );
            }
        }
        function watch(anim: Animation) {
            anim.onfinish = () => {
                if (!animations.every((a) => a.playState === 'finished')) return;
                if (state === 'opening') {
                    state = 'open';
                    imgAnim?.cancel();
                    imgAnim = null;
                } else if (state === 'closing') cleanup();
            };
            return anim;
        }
        function flipKeyframes(thumb: DOMRect, final: DOMRect) {
            const s = Math.max(thumb.width / final.width, thumb.height / final.height);
            const tx = thumb.left + thumb.width / 2 - final.left - (final.width * s) / 2;
            const ty = thumb.top + thumb.height / 2 - final.top - (final.height * s) / 2;
            const cropX = (final.width * s - thumb.width) / 2 / s;
            const cropY = (final.height * s - thumb.height) / 2 / s;
            return {
                from: {
                    transform: `translate(${tx}px,${ty}px) scale(${s})`,
                    clipPath: `inset(${cropY}px ${cropX}px ${cropY}px ${cropX}px round ${10 / s}px)`,
                },
                to: { transform: 'translate(0,0) scale(1)', clipPath: 'inset(0px 0px 0px 0px round 12px)' },
            };
        }
        function openGem(btn: HTMLButtonElement) {
            if (state !== 'closed') return;
            const probe = new Image();
            probe.src = fullSrc(btn);
            if (probe.complete && probe.naturalWidth) {
                startOpen(btn);
                return;
            }
            state = 'opening';
            const go = () => {
                if (state !== 'opening') return;
                state = 'closed';
                startOpen(btn);
            };
            probe.onload = go;
            probe.onerror = go;
        }
        function startOpen(btn: HTMLButtonElement) {
            if (state !== 'closed') return;
            const thumb = btn.querySelector('img')!.getBoundingClientRect();
            state = 'opening';
            show(buttons.indexOf(btn));
            overlay.hidden = false;
            document.documentElement.classList.add('book-open');
            const final = img.getBoundingClientRect();
            animations = [];
            if (reduceMotion.matches || !final.width) {
                animations.push(watch(backdrop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, fill: 'forwards', easing: 'ease-out' })));
                imgAnim = watch(img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, fill: 'forwards', easing: 'ease-out' }));
                animations.push(imgAnim);
                animations.push(watch(controls.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, fill: 'forwards', easing: 'ease-out' })));
            } else {
                const keys = flipKeyframes(thumb, final);
                animations.push(watch(backdrop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, fill: 'forwards', easing: 'ease-out' })));
                imgAnim = watch(img.animate([keys.from, keys.to], { duration: 520, fill: 'forwards', easing: 'cubic-bezier(.22,.9,.24,1)' }));
                animations.push(imgAnim);
                animations.push(watch(controls.animate(
                    [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }],
                    { duration: 300, delay: 220, fill: 'both', easing: 'ease-out' },
                )));
            }
            closeBtn.focus({ preventScroll: true });
        }
        function closeGem() {
            if (state === 'closed' || state === 'closing') return;
            if (state === 'opening') {
                state = 'closing';
                animations.forEach((a) => { a.playbackRate = 1.25; a.reverse(); });
                return;
            }
            state = 'closing';
            navAnim?.cancel();
            animations.forEach((a) => a.cancel());
            animations = [];
            const thumb = buttons[index].querySelector('img')!.getBoundingClientRect();
            const final = img.getBoundingClientRect();
            const inView = thumb.bottom > 0 && thumb.top < window.innerHeight;
            if (reduceMotion.matches || !inView || !final.width) {
                animations.push(watch(backdrop.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards', easing: 'ease-in' })));
                animations.push(watch(img.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards', easing: 'ease-in' })));
                animations.push(watch(controls.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards', easing: 'ease-in' })));
            } else {
                const keys = flipKeyframes(thumb, final);
                animations.push(watch(backdrop.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, fill: 'forwards', easing: 'ease-in' })));
                animations.push(watch(img.animate([keys.to, keys.from], { duration: 460, fill: 'forwards', easing: 'cubic-bezier(.3,.7,.3,1)' })));
                animations.push(watch(controls.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards', easing: 'ease-in' })));
            }
        }
        function cleanup() {
            overlay.hidden = true;
            document.documentElement.classList.remove('book-open');
            animations.forEach((a) => a.cancel());
            animations = [];
            state = 'closed';
            markAway();
            buttons[index].focus({ preventScroll: true });
        }
        function nav(dir: number) {
            if (state !== 'open') return;
            show(index + dir, dir);
        }
        const clickHandlers = buttons.map((btn) => {
            const h = () => openGem(btn);
            btn.addEventListener('click', h);
            return h;
        });
        const onBackdrop = () => closeGem();
        const onClose = () => closeGem();
        const onPrev = () => nav(-1);
        const onNext = () => nav(1);
        backdrop.addEventListener('click', onBackdrop);
        closeBtn.addEventListener('click', onClose);
        prevBtn.addEventListener('click', onPrev);
        nextBtn.addEventListener('click', onNext);
        let touchX: number | null = null;
        let touchY: number | null = null;
        const onTouchStart = (e: TouchEvent) => {
            touchX = e.changedTouches[0].clientX;
            touchY = e.changedTouches[0].clientY;
        };
        const onTouchEnd = (e: TouchEvent) => {
            if (touchX === null || touchY === null) return;
            const dx = e.changedTouches[0].clientX - touchX;
            const dy = e.changedTouches[0].clientY - touchY;
            touchX = touchY = null;
            if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
            nav(dx < 0 ? 1 : -1);
        };
        overlay.addEventListener('touchstart', onTouchStart, { passive: true });
        overlay.addEventListener('touchend', onTouchEnd, { passive: true });
        const onKey = (e: KeyboardEvent) => {
            if (overlay.hidden) return;
            if (e.key === 'Escape') closeGem();
            else if (e.key === 'ArrowLeft') nav(-1);
            else if (e.key === 'ArrowRight') nav(1);
            else if (e.key === 'Tab') {
                e.preventDefault();
                const order = [prevBtn, closeBtn, nextBtn];
                const at = order.indexOf(document.activeElement as HTMLButtonElement);
                const next = e.shiftKey ? order[(at - 1 + order.length) % order.length] : order[(at + 1) % order.length];
                next.focus({ preventScroll: true });
            }
        };
        document.addEventListener('keydown', onKey);
        const preload = () => buttons.forEach((btn) => { const pre = new Image(); pre.src = fullSrc(btn); });
        window.addEventListener('load', preload);
        return () => {
            buttons.forEach((btn, i) => btn.removeEventListener('click', clickHandlers[i]));
            backdrop.removeEventListener('click', onBackdrop);
            closeBtn.removeEventListener('click', onClose);
            prevBtn.removeEventListener('click', onPrev);
            nextBtn.removeEventListener('click', onNext);
            overlay.removeEventListener('touchstart', onTouchStart);
            overlay.removeEventListener('touchend', onTouchEnd);
            document.removeEventListener('keydown', onKey);
            window.removeEventListener('load', preload);
            document.documentElement.classList.remove('book-open');
        };
    }, []);

    return (
        <div ref={rootRef}>
            {variant === 'peek' ? (
                <div className="gems-peek">
                    {items.map((item) => (
                        <button key={item.label} type="button" data-gem aria-label={`enlarge: ${item.label}`}>
                            <img src={item.thumb ?? item.src} data-full={item.src} alt={item.alt} loading="lazy" />
                        </button>
                    ))}
                </div>
            ) : (
                <div className="gems-grid">
                    {items.map((item, i) => (
                        <figure className="gem" key={item.label}>
                            <button type="button" data-gem aria-label={`enlarge: ${item.label}`}>
                                <img src={item.src} data-full={item.src} alt={item.alt} width={item.width} height={item.height} loading={i < 4 ? undefined : 'lazy'} />
                            </button>
                        </figure>
                    ))}
                </div>
            )}
            <div className="gem-overlay" role="dialog" aria-modal="true" aria-label="gem" hidden>
                <div className="gem-backdrop"></div>
                <div className="gem-stage">
                    <img alt="" />
                    <div className="gem-controls">
                        <button type="button" className="gem-nav" id="gem-prev" aria-label="previous gem">
                            <svg width="9" height="16" viewBox="0 0 9 16" aria-hidden="true"><path d="M8 1.5 1.5 8 8 14.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        </button>
                        <button type="button" className="book-close" id="gem-close">close</button>
                        <button type="button" className="gem-nav" id="gem-next" aria-label="next gem">
                            <svg width="9" height="16" viewBox="0 0 9 16" aria-hidden="true"><path d="M1 1.5 7.5 8 1 14.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
