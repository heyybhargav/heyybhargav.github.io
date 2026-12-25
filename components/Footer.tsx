import { site } from '@/lib/site';

export function Footer() {
    return (
        <footer className="site-footer">
            <span>© {new Date().getFullYear()} {site.name}</span>
            <div className="foot-links">
                <a href={site.x} target="_blank" rel="noopener noreferrer">x</a>
                <a href={`mailto:${site.email}`}>email</a>
                <a href={site.linkedin} target="_blank" rel="noopener noreferrer">linkedin</a>
            </div>
        </footer>
    );
}
