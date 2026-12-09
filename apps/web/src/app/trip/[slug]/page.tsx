import { EmptyNotice } from '@/components/PageStates';
import { fetchDestinationSlugs } from '@/lib/destinations';
import { SplitFlap } from '@concourse/ui';

export const dynamicParams = false;

export async function generateStaticParams() {
  const slugs = await fetchDestinationSlugs();
  return slugs.map((slug) => ({ slug }));
}

function titleFromSlug(slug: string): string {
  return slug
    .split('-')
    .filter((part) => part.length > 2 || !/^[a-z]{2}$/.test(part))
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export default function TripPage({ params }: { params: { slug: string } }) {
  const city = titleFromSlug(params.slug);
  return (
    <main className="page">
      <a href="/" className="body-s" style={{ fontWeight: 600, textDecoration: 'none' }}>
        ← Today's three
      </a>
      <section className="stack">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <SplitFlap text="C1" label="Gate pending" />
          <SplitFlap text="···" length={3} label="Origin pending" />
          <span style={{ color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }} aria-hidden="true">
            →
          </span>
          <SplitFlap text={params.slug.slice(0, 3).toUpperCase()} label={city} />
        </div>
        <h1 className="title" style={{ margin: 0, fontSize: 36, lineHeight: '40px' }}>
          {city}
        </h1>
        <p className="body muted" style={{ margin: 0 }}>
          Trip guide skeleton for /trip/{params.slug}/. Real content ships in spec 023.
        </p>
      </section>
      <EmptyNotice title="Guide not loaded yet.">
        Neighborhoods, prices and partner links arrive with the public read API and trip-detail specs. This route is pre-rendered so share
        URLs and a11y checks work now.
      </EmptyNotice>
    </main>
  );
}
