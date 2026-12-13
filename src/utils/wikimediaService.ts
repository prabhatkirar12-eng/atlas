export interface WikimediaMediaMeta {
  imageUrl: string;
  author: string;
  license: string;
  descriptionUrl: string;
}

const cache = new Map<string, WikimediaMediaMeta | null>();

function stripHtml(raw?: string): string {
  if (!raw) return '';
  return raw.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

export async function fetchWikimediaImageInfo(
  fileTitle?: string
): Promise<WikimediaMediaMeta | null> {
  if (!fileTitle) return null;
  if (cache.has(fileTitle)) {
    return cache.get(fileTitle) ?? null;
  }

  try {
    const endpoint = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(
      fileTitle
    )}&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=960&format=json&origin=*`;

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4500);
    const res = await fetch(endpoint, { signal: controller.signal });
    window.clearTimeout(timer);

    if (!res.ok) {
      cache.set(fileTitle, null);
      return null;
    }

    const data = await res.json();
    const pages = data?.query?.pages;
    if (!pages) {
      cache.set(fileTitle, null);
      return null;
    }

    const firstKey = Object.keys(pages)[0];
    const page = pages[firstKey];
    const info = page?.imageinfo?.[0];
    if (!info) {
      cache.set(fileTitle, null);
      return null;
    }

    const meta: WikimediaMediaMeta = {
      imageUrl: info.thumburl || info.url,
      author: stripHtml(info.extmetadata?.Artist?.value) || 'Wikimedia Commons Contributor',
      license: stripHtml(info.extmetadata?.LicenseShortName?.value) || 'CC / Public Domain',
      descriptionUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(fileTitle)}`,
    };
    cache.set(fileTitle, meta);
    return meta;
  } catch {
    cache.set(fileTitle, null);
    return null;
  }
}
