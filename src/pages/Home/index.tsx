import React from 'react';
import styled from 'styled-components';
import SEO from '../../components/SEO';
import { clinicSchema, siteUrl, treatmentPages } from '../../data/clinic';
import HeroSection from '../../components/sections/Hero';
import PainPointsSection from '../../components/sections/PainPoints';
import HowItWorksSection from '../../components/sections/HowItWorks';
import AboutSection from '../../components/sections/About';
import ServicesSection from '../../components/sections/Services';
import TestimonialsSection from '../../components/sections/Testimonials';
import ContactSection from '../../components/sections/Contact';
import HomeEnhancements from '../../components/sections/HomeEnhancements';

const HomeContainer = styled.div``;

const homeSchema = clinicSchema;

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${siteUrl}/#website`,
  name: 'UnoVitta Clínicas',
  url: `${siteUrl}/`,
  inLanguage: 'pt-BR',
  publisher: { '@id': clinicSchema['@id'] },
  hasPart: [
    { '@type': 'AboutPage', name: 'Sobre a UnoVitta', url: `${siteUrl}/sobre/` },
    { '@type': 'ContactPage', name: 'Contato', url: `${siteUrl}/contato/` },
    { '@type': 'WebPage', name: 'Política de Privacidade', url: `${siteUrl}/privacidade/` },
  ],
};

const servicesSchema = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Tratamentos da UnoVitta',
  itemListElement: treatmentPages.map((treatment, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    item: { '@type': 'Service', ...treatment, provider: { '@id': clinicSchema['@id'] } },
  })),
};
const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Como funciona a primeira avaliação?',
      acceptedAnswer: { '@type': 'Answer', text: 'Você conta o que deseja melhorar, a equipe entende seu caso e explica os próximos passos com clareza. A indicação de tratamento acontece depois da avaliação.' }
    },
    {
      '@type': 'Question',
      name: 'Preciso saber qual tratamento quero antes de falar com a clínica?',
      acceptedAnswer: { '@type': 'Answer', text: 'Não. Você pode começar explicando sua principal preocupação e a equipe ajuda a organizar as possibilidades.' }
    },
    {
      '@type': 'Question',
      name: 'A clínica atende em Brazlândia?',
      acceptedAnswer: { '@type': 'Answer', text: 'Sim. A UnoVitta está localizada em Brazlândia, no Distrito Federal. Consulte a página de Contato para endereço, telefone e rota.' }
    },
    {
      '@type': 'Question',
      name: 'Como agendo pelo WhatsApp?',
      acceptedAnswer: { '@type': 'Answer', text: 'Clique em qualquer botão de agendamento, revise a mensagem pronta e envie para iniciar a conversa com a equipe.' }
    }
  ]
};

const Home: React.FC = () => {
  return (
    <HomeContainer>
      <SEO 
        title="UnoVitta | Juntos, para cuidar melhor de você"
        description="Precisa cuidar do seu sorriso em Brazlândia? Agende uma avaliação odontológica com atendimento humanizado, tecnologia avançada e um plano claro para o seu caso." 
        keywords="avaliação odontológica em Brazlândia, clínica odontológica, dentista em Brazlândia, agendar avaliação, tratamento dentário"
        canonical="/"
        image="/images/hero-equipe-paciente.jpg"
        schema={[homeSchema, websiteSchema, servicesSchema, faqSchema]}
      />
      <HeroSection />
      <PainPointsSection />
      <HowItWorksSection />
      <AboutSection />
      <ServicesSection />
      <TestimonialsSection />
      <ContactSection includeSEO={false} />
      <HomeEnhancements />
    </HomeContainer>
  );
};

export default Home;
