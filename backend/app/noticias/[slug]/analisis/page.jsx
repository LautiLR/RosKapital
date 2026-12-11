import Link from "next/link";
import { notFound } from "next/navigation";
import { marked } from "marked";
import { analisisEditoriales, analisisDe, notaEditorial, fechaLarga } from "@/lib/noticiasEditorial";
import AvisoLegal from "@/components/AvisoLegal";

const SITE_URL = "https://www.rosform.com.ar";

export function generateStaticParams() {
  return analisisEditoriales().map((a) => ({ slug: a.slug }));
}

export function generateMetadata({ params }) {
  const a = analisisDe(params.slug);
  if (!a) return {};
  const url = `${SITE_URL}/noticias/${a.slug}/analisis`;
  return {
    title: { absolute: a.seoTitle || a.title },
    description: a.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      siteName: "RosForm",
      locale: "es_AR",
      title: a.seoTitle || a.title,
      description: a.description,
      publishedTime: a.date,
      authors: [a.author],
    },
  };
}

export default function Analisis({ params }) {
  const a = analisisDe(params.slug);
  if (!a) notFound();
  const nota = notaEditorial(params.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    datePublished: a.date,
    inLanguage: "es-AR",
    mainEntityOfPage: `${SITE_URL}/noticias/${a.slug}/analisis`,
    author: { "@type": "Organization", name: a.author },
    publisher: { "@type": "Organization", name: "RosForm", url: SITE_URL },
  };

  return (
    <main className="contenedor" style={{ paddingBottom: 60 }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <div className="articulo-head">
        <p className="eyebrow">
          <Link href="/noticias">RosKapital</Link> · Análisis
        </p>
        <h1>{a.title}</h1>
        <p className="nota-meta">
          Por {a.author} · <time dateTime={a.date}>{fechaLarga(a.date)}</time>
        </p>
        <p className="aviso-analisis">
          <strong>Opinión del autor.</strong> Este análisis plantea escenarios posibles y no
          constituye una recomendación de inversión. Nadie sabe qué va a pasar en el mercado.
        </p>
        {nota && (
          <p className="nota-origen">
            Sobre la nota: <Link href={`/noticias/${nota.slug}`}>{nota.title}</Link>
          </p>
        )}
      </div>

      <article className="prosa nota-cuerpo analisis-cuerpo">
        <div dangerouslySetInnerHTML={{ __html: marked.parse(a.cuerpo) }} />
        <AvisoLegal texto="Este análisis es una opinión del autor con fines informativos y educativos. No constituye una recomendación de inversión." />
      </article>
    </main>
  );
}
