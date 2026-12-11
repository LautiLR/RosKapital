import Link from "next/link";
import { notFound } from "next/navigation";
import { marked } from "marked";
import {
  notasEditoriales,
  notaEditorial,
  analisisDe,
  fechaLarga,
  MARCADOR_IMAGEN,
} from "@/lib/noticiasEditorial";
import AvisoLegal from "@/components/AvisoLegal";

const SITE_URL = "https://www.rosform.com.ar";

export function generateStaticParams() {
  return notasEditoriales().map((n) => ({ slug: n.slug }));
}

export function generateMetadata({ params }) {
  const n = notaEditorial(params.slug);
  if (!n) return {};
  const url = `/noticias/${n.slug}`;
  return {
    title: { absolute: n.seoTitle || n.title },
    description: n.description,
    alternates: { canonical: `${SITE_URL}${url}` },
    openGraph: {
      type: "article",
      url: `${SITE_URL}${url}`,
      siteName: "RosForm",
      locale: "es_AR",
      title: n.seoTitle || n.title,
      description: n.description,
      publishedTime: n.date,
      authors: [n.author],
      images: n.image ? [{ url: `${SITE_URL}${n.image}`, alt: n.imageAlt }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: n.seoTitle || n.title,
      description: n.description,
      images: n.image ? [`${SITE_URL}${n.image}`] : [],
    },
  };
}

export default function Nota({ params }) {
  const n = notaEditorial(params.slug);
  if (!n) notFound();
  const analisis = analisisDe(n.slug);

  // El cuerpo se parte en el marcador: párrafos, imagen con pie, párrafos.
  const [antes, despues] = n.cuerpo.split(MARCADOR_IMAGEN);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: n.title,
    description: n.description,
    datePublished: n.date,
    dateModified: n.date,
    inLanguage: "es-AR",
    mainEntityOfPage: `${SITE_URL}/noticias/${n.slug}`,
    image: n.image ? [`${SITE_URL}${n.image}`] : undefined,
    author: { "@type": "Organization", name: n.author },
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
          <Link href="/noticias">RosKapital</Link>
        </p>
        <h1>{n.title}</h1>
        <p className="una-frase-grande">{n.bajada}</p>
        <p className="nota-meta">
          Por {n.author} · <time dateTime={n.date}>{fechaLarga(n.date)}</time>
        </p>
      </div>

      <article className="prosa nota-cuerpo">
        <div dangerouslySetInnerHTML={{ __html: marked.parse(antes || "") }} />
        {n.image && (
          <figure className="nota-figura">
            <img src={n.image} alt={n.imageAlt || ""} width="1200" height="800" loading="lazy" decoding="async" />
            {n.imageCaption && <figcaption>{n.imageCaption}</figcaption>}
          </figure>
        )}
        {despues && <div dangerouslySetInnerHTML={{ __html: marked.parse(despues) }} />}
        {n.sources.length > 0 && (
          <p className="nota-fuentes">
            <strong>Fuentes:</strong> {n.sources.join(", ")}.
          </p>
        )}
        {analisis && (
          <Link href={`/noticias/${n.slug}/analisis`} className="nota-analisis-link">
            <span>Análisis de escenarios</span>
            <strong>Qué podría pasar: escenario alcista y bajista</strong>
            <em>Opinión del autor, no es una recomendación de inversión.</em>
          </Link>
        )}
        <AvisoLegal />
      </article>
    </main>
  );
}
