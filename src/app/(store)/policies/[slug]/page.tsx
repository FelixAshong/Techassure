import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { POLICIES } from "@/components/content/policies";
import s from "@/components/content/Content.module.css";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return POLICIES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = POLICIES.find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.summary } : { title: "Policy" };
}

export default async function PolicyPage({ params }: Props) {
  const { slug } = await params;
  const policy = POLICIES.find((p) => p.slug === slug);
  if (!policy) notFound();

  return (
    <article className={`container ${s.page}`}>
      <div className={s.wrap}>
        <nav className={s.nav} aria-label="Policies">
          {POLICIES.map((p) => (
            <Link key={p.slug} href={`/policies/${p.slug}`} aria-current={p.slug === slug ? "page" : undefined}>
              {p.title}
            </Link>
          ))}
        </nav>
        <header>
          <p className={s.eyebrow}>Policies</p>
          <h1 className={s.title}>{policy.title}</h1>
          <p className={s.lead}>{policy.summary}</p>
        </header>
        <div className={s.prose}>
          {policy.sections.map((sec) => (
            <section key={sec.heading}>
              <h2>{sec.heading}</h2>
              {sec.body.map((para) => (
                <p key={para.slice(0, 32)}>{para}</p>
              ))}
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
