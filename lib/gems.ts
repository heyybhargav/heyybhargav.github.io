import imgMouse from '@/app/vault/img-mouse';
import imgRaptor from '@/app/vault/img-raptor';
import imgDelusional from '@/app/vault/img-delusional';
import imgCourage from '@/app/vault/img-courage';
import imgUncertainty from '@/app/vault/img-uncertainty';
import { chart, mastery, truthful } from '@/app/vault/img-more1';
import { deep, personally } from '@/app/vault/img-more2';
import { commitment, emerson } from '@/app/vault/img-more3';
import { peekImgs } from '@/components/peek-imgs';
import { graphThumb } from '@/lib/redesign-images';

export type Gem = { src: string; label: string; alt: string; width: number; height: number };

export const gems: Gem[] = [
    { src: imgMouse, label: "you cannot use someone else's map to find yourself", alt: "a mouse with a walking stick beside a frozen stream. caption: you cannot use someone else's map to find yourself", width: 960, height: 940 },
    { src: imgRaptor, label: 'make it exist first', alt: 'three spacex raptor engines side by side, raptor 1, 2 and 3, with the text: make it exist first, you can make it good later', width: 960, height: 604 },
    { src: imgDelusional, label: 'be delusional', alt: 'a man crouching in a hangar full of scattered wreckage, with the text: be delusional.', width: 960, height: 1046 },
    { src: imgCourage, label: 'the courage to disappoint', alt: 'a hiker on a mountain ridge at sunrise, with the quote: may i find the courage to disappoint people who expect me to stay small. michell c. clark', width: 730, height: 1280 },
    { src: imgUncertainty, label: 'tolerance for uncertainty', alt: 'an illustration of a man on a path leading into tangled roller-coaster tracks above clouds, with the text: tolerance for uncertainty is the most valuable human trait', width: 960, height: 1200 },
    { src: chart, label: 'unkind truths', alt: 'a chart by william meijer: unkind truths trend a system upward over time, kind lies trend it downward', width: 959, height: 959 },
    { src: mastery, label: 'mastery', alt: "text: mastery is the best goal because the rich can't buy it, the impatient can't rush it, the privileged can't inherit it, and nobody can steal it. you can only earn it through hard work. mastery is the ultimate status.", width: 968, height: 398 },
    { src: truthful, label: 'be truthful', alt: 'text: be truthful. be sincere. do you really want to be rid of your problems? man gets what he wants.', width: 1179, height: 1165 },
    { src: deep, label: 'going deep and staying curious', alt: 'text: going deep and staying curious, by patrick collison, advice (2021)', width: 905, height: 1280 },
    { src: personally, label: "don't take it personally", alt: "text: don't take it personally. whatever happens around you, don't take it personally.", width: 973, height: 1280 },
    { src: commitment, label: 'interested vs committed', alt: "text: there's a big difference between being interested in something and being committed to it.", width: 735, height: 894 },
    { src: emerson, label: 'every day is the best day', alt: 'ralph waldo emerson: write it on your heart that every day is the best day in the year.', width: 1037, height: 1280 },
];

/** Homepage peek: the first six gems. Thumbs are cropped to the card ratio,
    the graph one padded so its axes survive. Full images open in place. */
export const peekGems = gems.slice(0, 6).map((gem, i) => ({
    ...gem,
    thumb: i < 5 ? peekImgs[i] : graphThumb,
}));
