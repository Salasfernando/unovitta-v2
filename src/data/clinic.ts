import { TELEPHONE_LINK, buildWhatsAppUrl } from '../utils/whatsapp.ts';

export const siteUrl = 'https://www.unovitta.com.br';

// Public business facts already displayed on the site's contact page.
export const clinicSchema = {
  '@context': 'https://schema.org',
  '@id': `${siteUrl}/#clinic`,
  '@type': ['Dentist', 'LocalBusiness', 'Organization'],
  name: 'UnoVitta Clínicas',
  url: `${siteUrl}/`,
  telephone: TELEPHONE_LINK,
  email: 'unovittaclinicas@gmail.com',
  logo: `${siteUrl}/logo.png`,
  image: `${siteUrl}/images/hero-equipe-paciente.jpg`,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Quadra 37, Conjunto A, lote 2 - loja 3, Vila São José',
    addressLocality: 'Brazlândia',
    addressRegion: 'DF',
    postalCode: '72700-000',
    addressCountry: 'BR',
  },
  geo: { '@type': 'GeoCoordinates', latitude: -15.663365, longitude: -48.201212 },
  areaServed: 'Brazlândia, Brasília - DF',
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '18:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '08:00', closes: '12:00' },
  ],
  sameAs: ['https://www.instagram.com/unovittaclinicas', 'https://pt-br.facebook.com/unovitta/'],
};

export const treatmentPages = [
  { name: 'Implantes Dentários', url: `${siteUrl}/servicos/implantes/` },
  { name: 'Lentes de Contato Dental', url: `${siteUrl}/servicos/estetica/` },
  { name: 'Alinhadores Invisíveis', url: `${siteUrl}/servicos/alinhadores/` },
  { name: 'Clareamento Dentário', url: `${siteUrl}/servicos/clareamento/` },
];

export const publicClinicInformation = {
  name: clinicSchema.name,
  address: clinicSchema.address,
  telephone: clinicSchema.telephone,
  email: clinicSchema.email,
  openingHours: clinicSchema.openingHoursSpecification,
  website: clinicSchema.url,
  about: `${siteUrl}/sobre/`,
  contact: `${siteUrl}/contato/`,
  privacy: `${siteUrl}/privacidade/`,
  whatsapp: buildWhatsAppUrl('Olá, gostaria de agendar uma avaliação odontológica na UnoVitta'),
  treatments: treatmentPages,
};
