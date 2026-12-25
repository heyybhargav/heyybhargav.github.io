import type { Metadata } from 'next';
import { GemsPage } from '@/components/GemsPage';
import '../redesign.css';

export const metadata: Metadata = { title: 'gems' };

export default function Gems() {
    return <GemsPage />;
}
