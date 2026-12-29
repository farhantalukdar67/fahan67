import Link from 'next/link';

export default function CheekyLink({ href, label }: { href: string; label: string }) {
    return <Link href={href}>{label} →</Link>;
}
