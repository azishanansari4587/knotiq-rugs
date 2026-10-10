import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.knotiqrugs.com';

    return {
        rules: [
            {
                userAgent: '*',
                allow: '/',
                disallow: [
                    '/admin/',
                    '/api/',
                    '/checkout/',
                    '/profile/',
                    '/orders/',
                    '/cart/',
                    '/wishlist/',
                ],
            },
            {
                userAgent: 'Googlebot',
                allow: '/',
                disallow: ['/admin/', '/api/', '/checkout/', '/profile/', '/orders/'],
            },
        ],
        sitemap: `${baseUrl}/sitemap.xml`,
    };
}
