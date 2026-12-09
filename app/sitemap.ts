import type { MetadataRoute } from 'next'
import { getPublicPagePaths } from '@/lib/public-page-paths'

export default function sitemap(): MetadataRoute.Sitemap {
  return getPublicPagePaths().map((path) => ({
    url: `https://www.death.box${path}`,
  }))
}
