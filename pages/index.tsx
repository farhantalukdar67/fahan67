import Head from 'next/head';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import MagnetCard from '../components/MagnetCard';
import CheekyLink from '../components/CheekyLink';

export default function Home() {
    return (
        <>
            <Head>
                <title>FARHAN — My World</title>
                <link rel="manifest" href="/manifest.json" />
            </Head>
            <main className="site">
                <nav className="nav">
                    <div className="navlinks">
                        <Link href="/about">About</Link>
                        <Link href="/contact">Contact</Link>
                        <Link href="/socials">Socials</Link>
                    </div>
                </nav>
                <section className="hero">
                    <div className="eyebrow"><Sparkles size={15} /> PERSONAL SPACE</div>
                    <h1>Hey, I’m <em>FARHAN.</em></h1>
                    <p className="lead">Welcome to my little corner of the internet — everything here is about me, my links, and the places you can find me online.</p>
                    <div className="actions">
                        <Link href="/about" className="primary">Get to know me <ArrowRight size={18} /></Link>
                        <Link href="/contact" className="secondary">Contact me</Link>
                    </div>
                </section>
                <section className="cards">
                    <article className="snow-card"><MagnetCard><span className="num">01</span><h2>Who I am</h2><p>A personal profile with my story, interests and what I’m working toward.</p><Link href="/about">Explore →</Link></MagnetCard></article>
                    <article className="snow-card"><MagnetCard><span className="num">02</span><h2>Reach me</h2><p>My public contact details in one simple, easy-to-share place.</p><Link href="/contact">Contact →</Link></MagnetCard></article>
                    <article className="snow-card"><MagnetCard><span className="num">03</span><h2>Find me</h2><p>My social profiles and other public accounts, all together.</p><Link href="/socials">Socials →</Link></MagnetCard></article>
                    <article className="snow-card"><MagnetCard><span className="num">04</span><h2>Interest & More</h2><p>A closer look at the things I keep coming back to — beyond the usual profile.</p><CheekyLink href="/interests" label="Open the space" /></MagnetCard></article>
                    <article className="snow-card"><MagnetCard><span className="num">05</span><h2>Check It Out</h2><p>Step into a quiet winter frame shaped out of drifting snow.</p><Link href="/check-it-out">Step inside →</Link></MagnetCard></article>
                </section>
                <footer><span>© 2026 FARHAN</span></footer>
            </main>
        </>
    );
}
