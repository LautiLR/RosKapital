// Sitemap automático — Next.js lo sirve solo en /sitemap.xml
// Se regenera solo con cada build: cualquier concepto o artículo nuevo
// que agregues en contenido/ aparece acá sin tocar este archivo.
import { conceptos, articulosVideo } from "@/lib/contenido";
import { notasEditoriales, analisisEditoriales } from "@/lib/noticiasEditorial";

const SITE_URL = "https://www.rosform.com.ar";

export default function sitemap() {
  const ahora = new Date();

  const estaticas = [
    { url: `${SITE_URL}/`, lastModified: ahora, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/conceptos`, lastModified: ahora, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/videos`, lastModified: ahora, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/noticias`, lastModified: ahora, changeFrequency: "daily", priority: 0.9 },
  ];

  const fichasConceptos = conceptos().map((c) => ({
    url: `${SITE_URL}/conceptos/${c.slug}`,
    lastModified: ahora,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const articulos = articulosVideo().map((a) => ({
    url: `${SITE_URL}/videos/${a.slug}`,
    lastModified: a.fecha ? new Date(a.fecha) : ahora,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const notas = notasEditoriales().map((n) => ({
    url: `${SITE_URL}/noticias/${n.slug}`,
    lastModified: new Date(n.date),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const analisis = analisisEditoriales().map((a) => ({
    url: `${SITE_URL}/noticias/${a.slug}/analisis`,
    lastModified: new Date(a.date),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...estaticas, ...fichasConceptos, ...articulos, ...notas, ...analisis];
}
