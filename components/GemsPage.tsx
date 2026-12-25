import { GemGallery } from '@/components/GemGallery';
import { gems } from '@/lib/gems';

function BackLink({ foot }: { foot?: boolean }) {
    return (
        <a className={foot ? 'back-link back-link--foot' : 'back-link'} href="/">
            <svg width="7" height="12" viewBox="0 0 7 12" aria-hidden="true">
                <path d="M6 1 1 6l5 5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>home</span>
        </a>
    );
}

export function GemsPage() {
    return (
        <div className="rd">
            <BackLink />
            <div className="gems-head">
                <h1>gems</h1>
            </div>
            <GemGallery items={gems} variant="grid" />
            <BackLink foot />
            <footer className="rd-footer">
                <p>© {new Date().getFullYear()} bhargav chaudhari</p>
                <nav className="foot-links" aria-label="footer links">
                    <a href="https://x.com/heyybhargav" target="_blank" rel="noreferrer">x</a>
                    <a href="mailto:heyybhargav@gmail.com">email</a>
                    <a href="https://linkedin.com/in/bhargavchaudhari" target="_blank" rel="noreferrer">linkedin</a>
                </nav>
            </footer>
        </div>
    );
}
