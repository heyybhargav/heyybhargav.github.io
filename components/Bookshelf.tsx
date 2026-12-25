"use client";
import React, { useEffect, useRef } from 'react';
import { books as booksA } from '@/lib/bookshelf-books-a';
import { books as booksB } from '@/lib/bookshelf-books-b';
import { kiteRunnerCover, openPortrait, pachinkoMedallion } from '@/lib/redesign-images';

const covers = [...booksA, ...booksB].map((b) => b.cover).concat(kiteRunnerCover);

/**
 * Twelve original publisher-style spines on two shelves. Tapping one lifts it
 * out of its slot and rotates it into the front cover over the dimmed shelf.
 * Close, backdrop or escape settles it back into the exact slot.
 */
export function Bookshelf() {
    const rootRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        const spines = Array.from(root.querySelectorAll<HTMLButtonElement>('.spine'));
        const overlay = root.querySelector<HTMLElement>('.book-overlay')!;
        const backdrop = root.querySelector<HTMLElement>('.book-backdrop')!;
        const heldBook = root.querySelector<HTMLElement>('.held-book')!;
        const heldInner = root.querySelector<HTMLElement>('.held-inner')!;
        const heldSpine = root.querySelector<HTMLElement>('.held-spine')!;
        const heldShadow = root.querySelector<HTMLElement>('.held-shadow')!;
        const coverImg = root.querySelector<HTMLImageElement>('.held-cover img')!;
        const caption = root.querySelector<HTMLElement>('.book-caption')!;
        const overlayTitle = root.querySelector<HTMLElement>('#overlay-title')!;
        const overlayAuthor = root.querySelector<HTMLElement>('#overlay-author')!;
        const closeBtn = root.querySelector<HTMLButtonElement>('#book-close')!;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let state: 'closed' | 'opening' | 'open' | 'closing' = 'closed';
        let activeSpine: HTMLButtonElement | null = null;
        let animations: Animation[] = [];

        function targetRect() {
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            let w = Math.min(vw * 0.66, 300);
            const maxH = vh * 0.54;
            if (w * 1.5 > maxH) w = maxH / 1.5;
            const h = w * 1.5;
            const top = Math.max(20, (vh - h - 148) / 2);
            return { left: (vw - w) / 2, top, width: w, height: h };
        }
        type Rect = { left: number; top: number; width: number; height: number };
        function place(rect: Rect) {
            heldBook.style.left = rect.left + 'px';
            heldBook.style.top = rect.top + 'px';
            heldBook.style.width = rect.width + 'px';
            heldBook.style.height = rect.height + 'px';
        }
        function px(rect: Rect) {
            return { left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', height: rect.height + 'px' };
        }
        function watch(anim: Animation) {
            anim.onfinish = () => {
                if (!animations.every((a) => a.playState === 'finished')) return;
                if (state === 'opening') state = 'open';
                else if (state === 'closing') cleanup();
            };
            return anim;
        }
        function openBook(spine: HTMLButtonElement) {
            if (state !== 'closed') return;
            activeSpine = spine;
            overlayTitle.textContent = spine.getAttribute('data-title');
            overlayAuthor.textContent = spine.getAttribute('data-author');
            coverImg.src = spine.getAttribute('data-cover')!;
            const clone = spine.cloneNode(true) as HTMLButtonElement;
            clone.classList.remove('is-away');
            clone.removeAttribute('aria-haspopup');
            clone.removeAttribute('aria-label');
            clone.setAttribute('tabindex', '-1');
            clone.setAttribute('aria-hidden', 'true');
            heldSpine.innerHTML = '';
            heldSpine.appendChild(clone);
            const bounds = spine.getBoundingClientRect();
            const start: Rect = {
                left: bounds.left + (bounds.width - spine.offsetWidth) / 2,
                top: bounds.top + (bounds.height - spine.offsetHeight) / 2,
                width: spine.offsetWidth,
                height: spine.offsetHeight,
            };
            const target = targetRect();
            caption.style.top = target.top + target.height + 18 + 'px';
            overlay.hidden = false;
            document.documentElement.classList.add('book-open');
            spine.classList.add('is-away');
            state = 'opening';
            animations = [];
            if (reduceMotion.matches) {
                place(target);
                heldBook.style.transform = 'rotate(0deg)';
                heldInner.style.transform = 'rotateY(180deg)';
                heldShadow.style.opacity = '.5';
                animations.push(watch(backdrop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, fill: 'forwards', easing: 'ease-out' })));
                animations.push(watch(caption.animate(
                    [{ opacity: 0, transform: 'translate(-50%, 0)' }, { opacity: 1, transform: 'translate(-50%, 0)' }],
                    { duration: 180, fill: 'forwards', easing: 'ease-out' },
                )));
                animations.push(watch(heldBook.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, fill: 'forwards', easing: 'ease-out' })));
            } else {
                place(start);
                heldBook.style.transform = 'rotate(0deg)';
                heldInner.style.transform = 'rotateY(0deg)';
                heldShadow.style.opacity = '.25';
                const from = { ...px(start), transform: 'rotate(0deg)' };
                const to = { ...px(target), transform: 'rotate(0deg)' };
                animations.push(watch(backdrop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, fill: 'forwards', easing: 'ease-out' })));
                animations.push(watch(heldBook.animate([from, to], { duration: 680, fill: 'forwards', easing: 'cubic-bezier(.22,.9,.24,1)' })));
                animations.push(watch(heldInner.animate(
                    [
                        { transform: 'rotateY(0deg) translateY(0)' },
                        { transform: 'rotateY(90deg) translateY(-14px)', offset: 0.45 },
                        { transform: 'rotateY(180deg) translateY(0)' },
                    ],
                    { duration: 680, fill: 'forwards', easing: 'cubic-bezier(.22,.9,.24,1)' },
                )));
                animations.push(watch(heldShadow.animate(
                    [
                        { opacity: 0.25, transform: 'translateY(0) scaleX(.82)' },
                        { opacity: 0.5, transform: 'translateY(12px) scaleX(1)' },
                    ],
                    { duration: 680, fill: 'forwards', easing: 'cubic-bezier(.22,.9,.24,1)' },
                )));
                animations.push(watch(caption.animate(
                    [{ opacity: 0, transform: 'translate(-50%, 10px)' }, { opacity: 1, transform: 'translate(-50%, 0)' }],
                    { duration: 360, delay: 300, fill: 'forwards', easing: 'ease-out' },
                )));
            }
            closeBtn.focus({ preventScroll: true });
        }
        function closeBook() {
            if (state !== 'open' && state !== 'opening') return;
            state = 'closing';
            animations.forEach((a) => { a.playbackRate = 1.18; a.reverse(); });
        }
        function cleanup() {
            overlay.hidden = true;
            document.documentElement.classList.remove('book-open');
            if (activeSpine) {
                activeSpine.classList.remove('is-away');
                activeSpine.focus({ preventScroll: true });
            }
            animations.forEach((a) => a.cancel());
            animations = [];
            heldSpine.innerHTML = '';
            activeSpine = null;
            state = 'closed';
        }
        const clickHandlers = spines.map((spine) => {
            const h = () => openBook(spine);
            spine.addEventListener('click', h);
            return h;
        });
        backdrop.addEventListener('click', closeBook);
        closeBtn.addEventListener('click', closeBook);
        const onKey = (e: KeyboardEvent) => {
            if (state === 'closed') return;
            if (e.key === 'Escape') closeBook();
            if (e.key === 'Tab') {
                e.preventDefault();
                closeBtn.focus({ preventScroll: true });
            }
        };
        document.addEventListener('keydown', onKey);
        const onResize = () => {
            if (state !== 'open') return;
            const target = targetRect();
            animations.forEach((a) => a.cancel());
            animations = [];
            place(target);
            caption.style.top = target.top + target.height + 18 + 'px';
            backdrop.style.opacity = '1';
            caption.style.opacity = '1';
            caption.style.transform = 'translate(-50%, 0)';
            heldBook.style.transform = 'rotate(0deg)';
            heldInner.style.transform = 'rotateY(180deg)';
            heldShadow.style.opacity = '.5';
        };
        window.addEventListener('resize', onResize);
        const preload = () => spines.forEach((spine) => { const img = new Image(); img.src = spine.getAttribute('data-cover')!; });
        window.addEventListener('load', preload);
        return () => {
            spines.forEach((spine, i) => spine.removeEventListener('click', clickHandlers[i]));
            backdrop.removeEventListener('click', closeBook);
            closeBtn.removeEventListener('click', closeBook);
            document.removeEventListener('keydown', onKey);
            window.removeEventListener('resize', onResize);
            window.removeEventListener('load', preload);
            document.documentElement.classList.remove('book-open');
        };
    }, []);

    return (
        <div ref={rootRef} style={{ '--open-portrait': `url(${openPortrait})`, '--pachinko-medallion': `url(${pachinkoMedallion})` } as React.CSSProperties}>
            <div className="shelf">
                <div className="spines" role="group" aria-label="bookshelf, top shelf">
        <button type="button" className="spine spine--courage" style={{ '--w': 1.18, '--h': '276px' } as React.CSSProperties} aria-haspopup="dialog" aria-label="the courage to be disliked by ichiro kishimi and fumitake koga" data-title="the courage to be disliked" data-author="ichiro kishimi and fumitake koga" data-cover={covers[0]}><span className="spine-art" aria-hidden="true"><span className="courage-lines"><span className="v">THE COURAGE TO</span><span className="v">BE DISLIKED</span></span><span className="courage-authors"><span className="v">Ichiro Kishimi</span><span className="v">and Fumitake Koga</span></span><span className="logo atria-logo">A</span></span></button>
        <button type="button" className="spine spine--open" style={{ '--w': .92, '--h': '288px' } as React.CSSProperties} aria-haspopup="dialog" aria-label="open by andre agassi" data-title="open" data-author="andre agassi" data-cover={covers[1]}><span className="spine-art" aria-hidden="true"><span className="v open-author">ANDRE AGASSI</span><span className="open-portrait"></span><span className="open-title"><span className="v open-sub">AN AUTOBIOGRAPHY</span><span className="v open-word">OPEN</span></span><span className="logo">Harper</span></span></button>
        <button type="button" className="spine spine--apple" style={{ '--w': 1.02, '--h': '280px' } as React.CSSProperties} aria-haspopup="dialog" aria-label="apple in china by patrick mcgee" data-title="apple in china" data-author="patrick mcgee" data-cover={covers[2]}><span className="spine-art" aria-hidden="true"><span className="v apple-title">APPLE <span>IN</span> CHINA</span><span className="apple-rule"></span><span className="v apple-author">PATRICK McGEE</span><span className="logo">Simon &amp;<br />Schuster</span></span></button>
        <button type="button" className="spine spine--same" style={{ '--w': .96, '--h': '264px' } as React.CSSProperties} aria-haspopup="dialog" aria-label="same as ever by morgan housel" data-title="same as ever" data-author="morgan housel" data-cover={covers[3]}><span className="spine-art" aria-hidden="true"><span className="v same-title">Same as <span>Ever</span></span><span className="same-infinity">∞</span><span className="same-author">MORGAN<br />HOUSEL</span><span className="logo">Portfolio</span></span></button>
        <button type="button" className="spine spine--norwegian" style={{ '--w': .88, '--h': '276px' } as React.CSSProperties} aria-haspopup="dialog" aria-label="norwegian wood by haruki murakami" data-title="norwegian wood" data-author="haruki murakami" data-cover={covers[4]}><span className="spine-art" aria-hidden="true"><span className="v nor-author"><span className="nor-first">HARUKI</span> MURAKAMI</span><span className="v nor-title">NORWEGIAN WOOD</span><span className="foot"><span className="nor-dot"></span><span className="logo">Vintage</span></span></span></button>
        <button type="button" className="spine spine--kafka" style={{ '--w': 1.04, '--h': '280px' } as React.CSSProperties} aria-haspopup="dialog" aria-label="kafka on the shore by haruki murakami" data-title="kafka on the shore" data-author="haruki murakami" data-cover={covers[5]}><span className="spine-art" aria-hidden="true"><span className="v kafka-author">HARUKI MURAKAMI</span><svg className="kafka-cat" viewBox="0 0 24 24" aria-hidden="true"><path fill="#e5484d" d="M8.6 4.4 7.6 1.6l2.6 1.3M15.4 4.4l1-2.8-2.6 1.3"/><path fill="#e5484d" d="M12 2.8c1.9 0 3.4 1.5 3.4 3.4 0 .5-.1 1-.3 1.4 1.8 1 3 3 3.4 5.4.3 1.9.2 4-.2 6.2h-1.8c-.2-1.5-.5-2.8-1-3.9-.4 1.2-.6 2.5-.6 3.9H9.1c0-1.4-.2-2.7-.6-3.9-.5 1.1-.8 2.4-1 3.9H5.7c-.4-2.2-.5-4.3-.2-6.2.4-2.4 1.6-4.4 3.4-5.4-.2-.4-.3-.9-.3-1.4 0-1.9 1.5-3.4 3.4-3.4Z"/><path fill="none" stroke="#e5484d" strokeWidth="1.7" strokeLinecap="round" d="M18.2 19.4c1.7-.4 2.8-1.7 2.8-3.4"/></svg><span className="v kafka-title"><span className="kafka-big">KAFKA</span> ON THE <span className="kafka-big">SHORE</span></span><span className="logo">Vintage</span></span></button>
                </div>
                <div className="board" aria-hidden="true"></div>
            </div>
            <div className="shelf">
                <div className="spines" role="group" aria-label="bookshelf, bottom shelf">
        <button type="button" className="spine spine--pachinko" style={{ '--w': 1.12, '--h': '280px' } as React.CSSProperties} aria-haspopup="dialog" aria-label="pachinko by min jin lee" data-title="pachinko" data-author="min jin lee" data-cover={covers[6]}><span className="spine-art" aria-hidden="true"><span className="pachinko-note">National Bestselling<br />Author</span><span className="v pachinko-author">Min Jin Lee</span><span className="pachinko-medallion"></span><span className="v pachinko-title">PACHINKO</span><span className="logo pachinko-logo"><b>GCP</b>Grand<br />Central</span></span></button>
        <button type="button" className="spine spine--meluha" style={{ '--w': 1, '--h': '272px' } as React.CSSProperties} aria-haspopup="dialog" aria-label="the shiva trilogy by amish" data-title="the shiva trilogy" data-author="amish" data-cover={covers[7]}><span className="spine-art" aria-hidden="true"><span className="v meluha-title">THE IMMORTALS OF <span className="meluha-big">MELUHA</span></span><span className="meluha-author">AMISH</span><span className="foot"><span className="westland-logo">W</span></span></span></button>
        <button type="button" className="spine spine--jobs" style={{ '--w': .96, '--h': '264px' } as React.CSSProperties} aria-haspopup="dialog" aria-label="steve jobs by walter isaacson" data-title="steve jobs" data-author="walter isaacson" data-cover={covers[8]}><span className="spine-art" aria-hidden="true"><span className="v jobs-title">Steve Jobs <span>by Walter Isaacson</span></span><span className="logo">Simon &amp;<br />Schuster</span></span></button>
        <button type="button" className="spine spine--naval" style={{ '--w': 1.14, '--h': '276px' } as React.CSSProperties} aria-haspopup="dialog" aria-label="the almanack of naval ravikant by eric jorgenson" data-title="the almanack of naval ravikant" data-author="eric jorgenson" data-cover={covers[9]}><span className="spine-art" aria-hidden="true"><span className="v naval-title">THE ALMANACK OF NAVAL RAVIKANT</span><span className="v naval-author">ERIC JORGENSON</span><span className="foot"><svg className="naval-gear" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6.6" fill="none" stroke="#1c1c1e" strokeWidth="4.2" stroke-dasharray="3.1 2.7"/><circle cx="12" cy="12" r="2.5" fill="#1c1c1e"/></svg></span></span></button>
        <button type="button" className="spine spine--economy" style={{ '--w': .94, '--h': '268px' } as React.CSSProperties} aria-haspopup="dialog" aria-label="how to think about the economy by per l. bylund" data-title="how to think about the economy" data-author="per l. bylund" data-cover={covers[10]}><span className="spine-art" aria-hidden="true"><span className="v economy-title">HOW TO THINK ABOUT THE <span>ECONOMY</span></span><span className="economy-author">BYLUND</span><span className="logo">Mises</span></span></button>
        <button type="button" className="spine spine--kite" style={{ '--w': 1, '--h': '280px' } as React.CSSProperties} aria-haspopup="dialog" aria-label="the kite runner by khaled hosseini" data-title="the kite runner" data-author="khaled hosseini" data-cover={covers[11]}><span className="spine-art" aria-hidden="true"><span className="v kite-author">KHALED HOSSEINI</span><svg className="kite-mark" viewBox="0 0 24 24" aria-hidden="true"><path fill="#0b4f71" d="M13.5 1.5 21 9l-6.2 2.2L12 21l-1.6-8.6L3 9.5 10.2 7z"/><path fill="none" stroke="#0b4f71" strokeWidth="1.1" strokeLinecap="round" d="M12 21c-2.4 1.4-5 .8-6.4-1.2"/></svg><span className="v kite-title">The Kite Runner</span><span className="logo">Bloomsbury</span></span></button>
                </div>
                <div className="board" aria-hidden="true"></div>
            </div>
            <div className="book-overlay" role="dialog" aria-modal="true" aria-labelledby="overlay-title" hidden>
                <div className="book-backdrop"></div>
                <div className="held-book" aria-hidden="true">
                    <div className="held-shadow"></div>
                    <div className="held-inner">
                        <div className="held-face held-spine"></div>
                        <div className="held-face held-cover"><img alt="" /></div>
                    </div>
                </div>
                <div className="book-caption">
                    <h3 id="overlay-title"></h3>
                    <p id="overlay-author"></p>
                    <button type="button" className="book-close" id="book-close">close <span aria-hidden="true">×</span></button>
                </div>
            </div>
        </div>
    );
}
