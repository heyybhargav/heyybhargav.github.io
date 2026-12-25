import type { Metadata } from 'next';
import { GemsPage } from '@/components/GemsPage';
import '../redesign.css';

// The old address for what is now the gems page. Kept working so links
// already shared still land on the same page.
export const metadata: Metadata = { title: 'gems' };

export default function Vault() {
    return <GemsPage />;
}
