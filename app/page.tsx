import allEssays from '@/data/essays.json';
import { Bookshelf } from '@/components/Bookshelf';
import { GemGallery } from '@/components/GemGallery';
import { peekGems } from '@/lib/gems';
import { avatar, shotAcharya, shotSiftl, shotToken } from '@/lib/redesign-images';
import './redesign.css';

const selectedEssays = [
    { title: '23 questions that expose you', url: 'https://heyybhargav.substack.com/p/23-questions-that-expose-you' },
    { title: 'the freedom in commitment', url: 'https://heyybhargav.substack.com/p/the-freedom-in-commitment' },
    { title: '2027 is when the bill arrives', url: 'https://heyybhargav.substack.com/p/2027-is-when-the-bill-arrives' },
];
const essays = selectedEssays.map(
    (selected) => allEssays.find((essay) => essay.url === selected.url) ?? selected,
);

const projects = [
    {
        name: 'siftl',
        phrase: "save the internet's gems in one place",
        href: 'https://siftl.com/',
        shot: shotSiftl,
        alt: 'siftl landing page. save it, siftl brings it back',
    },
    {
        name: 'the token revolution',
        phrase: 'why tokens will run money and ai',
        href: 'https://thetokenrevolution.vercel.app/',
        shot: shotToken,
        alt: 'the token revolution explainer',
    },
    {
        name: 'acharya',
        phrase: 'any video, turned into a tutor',
        href: 'https://myacharya.vercel.app/',
        shot: shotAcharya,
        alt: 'acharya app. your lessons live here',
    },
];

const work = [
    { title: 'bolna, deployments', when: '2026 to now', body: 'taking an india-first voice AI calling platform to market.' },
    { title: 'provue AI, first hire', when: 'before bolna', body: "built the app from scratch, then figured out how to get it into people's hands." },
    { title: 'samarthya, investment analyst', when: '16 months', body: 'deployed $8M+ into 7 deeptech companies. wrote the memos on genai and evtols that the allocation decisions ran on.' },
];

export default function Home() {
    return (
        <div className="rd">
            <header>
                <div className="hero-row">
                    <img className="avatar" src={avatar} alt="bhargav chaudhari" width={104} height={104} />
                    <div>
                        <h1>bhargav chaudhari</h1>
                        <p className="places">
                            bangalore <span className="swap" aria-hidden="true">⇄</span> mumbai{' '}
                            <span className="swap" aria-hidden="true">⇄</span> nashik
                        </p>
                    </div>
                </div>
                <p className="intro">
                    i study incentives, build products, and deploy them where human behaviour is hardest to change.
                    right now on the deployments team at <a href="https://bolna.ai" target="_blank" rel="noreferrer">bolna</a>, taking
                    voice AI to indian enterprises. before that, first hire at{' '}
                    <a href="https://provue.ai/" target="_blank" rel="noreferrer">provue</a>, where i built the app and
                    the growth loops behind 350k+ users. iit bombay, economics &apos;24.
                </p>
                <nav className="meta" aria-label="links">
                    <a href="https://x.com/heyybhargav" target="_blank" rel="noreferrer">x</a>
                    <a href="mailto:heyybhargav@gmail.com">email</a>
                    <a href="https://linkedin.com/in/bhargavchaudhari" target="_blank" rel="noreferrer">linkedin</a>
                    <a href="#essays">essays</a>
                    <a href="/gems/">gems</a>
                </nav>
            </header>

            <section className="projects" aria-labelledby="made">
                <h2 id="made">projects</h2>
                {projects.map((project, i) => (
                    <article className="project" key={project.name}>
                        <a className="shot" href={project.href} target="_blank" rel="noreferrer">
                            <img src={project.shot} alt={project.alt} width={900} height={506} loading={i === 0 ? undefined : 'lazy'} />
                        </a>
                        <h3>
                            <a href={project.href} target="_blank" rel="noreferrer">
                                <span className="name">{project.name}:</span>{' '}
                                <span className="phrase">{project.phrase}</span>{' '}
                                <span className="arr" aria-hidden="true">↗</span>
                            </a>
                        </h3>
                    </article>
                ))}
            </section>

            <div className="duo">
                <section aria-labelledby="work">
                    <h2 id="work">work</h2>
                    {work.map((row) => (
                        <article className="row" key={row.title}>
                            <div className="row-head">
                                <h3>{row.title}</h3>
                                <span className="when">{row.when}</span>
                            </div>
                            <p>{row.body}</p>
                        </article>
                    ))}
                </section>

                <section id="essays" aria-labelledby="essays-h">
                    <h2 id="essays-h">essays</h2>
                    <ul className="essays">
                        {essays.map((essay) => (
                            <li key={essay.url}>
                                <a href={essay.url} target="_blank" rel="noreferrer">
                                    {essay.title.toLowerCase()} <span className="arr" aria-hidden="true">↗</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                    <a className="see-all" href="https://heyybhargav.substack.com/archive" target="_blank" rel="noreferrer">
                        see all essays
                    </a>
                </section>
            </div>

            <section aria-labelledby="books-h">
                <h2 id="books-h">books</h2>
                <Bookshelf />
            </section>

            <section aria-labelledby="gems-h">
                <h2 id="gems-h">gems</h2>
                <GemGallery items={peekGems} variant="peek" />
                <a className="see-all" href="/gems/">see all gems</a>
            </section>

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
