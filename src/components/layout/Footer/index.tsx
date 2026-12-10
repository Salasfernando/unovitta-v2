import React from 'react';
import { FaFacebook, FaInstagram, FaPhoneAlt, FaWhatsapp } from 'react-icons/fa';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { buildWhatsAppUrl, DISPLAY_PHONE_NUMBER, getWhatsAppLinkProps, TELEPHONE_LINK } from '../../../utils/whatsapp';
import { trackDirectionsClick, trackEmailClick, trackPhoneClick, trackWhatsAppConversion } from '../../../utils/analytics';

const FooterContainer = styled.footer`
  background-color: var(--color-primary-dark);
  color: var(--color-white);
  padding-top: var(--spacing-12);
  padding-bottom: var(--spacing-6);
`;

const FooterContent = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 1200px; 
  margin: 0 auto; 
  padding: 0 var(--spacing-4); 
`;

const FooterGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--spacing-8);
  width: 100%;
  
  @media (min-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }
  @media (min-width: 1024px) {
    grid-template-columns: repeat(4, 1fr);
  }
`;

const FooterColumn = styled.div`
  padding: 0 var(--spacing-2); 

  img {
    width: 150px;
    height: auto;
    margin-bottom: var(--spacing-4);
  }
`;

const FooterTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 700;
  margin-bottom: var(--spacing-4);
  color: var(--color-secondary);
`;

const FooterText = styled.p`
  margin-bottom: var(--spacing-4);
  font-size: 0.9rem; 
  line-height: 1.6; 
`;

const SocialLinks = styled.div`
  display: flex;
  gap: var(--spacing-4);
  margin-top: var(--spacing-4); // Added margin top
`;

const SocialLink = styled.a`
  color: var(--color-white);
  font-size: 1.5rem;
  transition: var(--transition-default);

  &:hover {
    color: var(--color-secondary);
    transform: scale(1.1); // Added hover effect
  }
`;

const FooterLinksList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-2);
`;

const FooterLinkItem = styled.li``;

const FooterLink = styled(Link)`
  color: var(--color-white);
  transition: var(--transition-default);
  text-decoration: none; 
  
  &:hover {
    color: var(--color-secondary);
    text-decoration: underline; 
  }
`;

const ContactItem = styled.div`
  display: flex;
  align-items: flex-start; 
  margin-bottom: var(--spacing-3);

`;

const ContactIconWrapper = styled.div`
  width: 1.5rem; 
  height: 1.5rem;
  margin-right: var(--spacing-3); 
  margin-top: var(--spacing-1);
  flex-shrink: 0;
  color: var(--color-white); 

  svg {
    width: 100%;
    height: 100%;
  }
`;

const ContactText = styled.div`
  color: var(--color-white);
  font-size: 0.9rem; 
  line-height: 1.6;

  a {
    color: var(--color-white);
    text-decoration: none;
    transition: var(--transition-default);
    
    &:hover {
      color: var(--color-secondary);
      text-decoration: underline;
    }
  }
`;

const Copyright = styled.div`
  width: 100%;
  border-top: 1px solid var(--color-gray-700);
  margin-top: var(--spacing-8);
  padding-top: var(--spacing-6);
  text-align: center;
  font-size: 0.8rem;
`;

const FooterCTASection = styled.section`
  background: var(--color-secondary);
  padding: var(--spacing-16) 0;
  text-align: center;
  width: 100%;
`;

const FooterCTAContainer = styled.div`
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 var(--spacing-4);
`;

const FooterCTATitle = styled.h2`
  font-size: 1.75rem;
  font-weight: 800;
  color: var(--color-dark);
  margin-bottom: var(--spacing-4);
  
  @media (min-width: 768px) {
    font-size: 2.25rem;
  }
`;

const FooterCTADescription = styled.p`
  font-size: 1rem;
  color: var(--color-dark);
  margin-bottom: var(--spacing-8);
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
`;

const FooterCTAButtons = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-4);
  justify-content: center;
  
  @media (min-width: 640px) {
    flex-direction: row;
  }
`;

const FooterCTAButton = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-4) var(--spacing-8);
  background-color: var(--color-primary);
  color: var(--color-white);
  font-weight: 800;
  border-radius: 0.75rem;
  transition: var(--transition-default);
  text-decoration: none;
  cursor: pointer;
  
  &:hover {
    background-color: var(--color-primary-dark);
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  }
  
  &.secondary {
    background-color: var(--color-white);
    color: var(--color-primary);
    border: 2px solid var(--color-white);
    
    &:hover {
      background-color: rgba(255, 255, 255, 0.3);
    }
  }
`;

const Footer: React.FC = () => {
  const whatsappLinkProps = getWhatsAppLinkProps();

  const handleFooterCTAWhatsAppClick = () => trackWhatsAppConversion('footer_cta', 'Agendar avaliação');
  const handleFooterSocialWhatsAppClick = () => trackWhatsAppConversion('footer_social', 'WhatsApp');

  return (
    <>
      <FooterCTASection>
        <FooterCTAContainer>
          <FooterCTATitle>Agende sua avaliação agora e dê o próximo passo com segurança</FooterCTATitle>
          <FooterCTADescription>
            Nossos profissionais estão prontos para ajudar você a alcançar o sorriso dos seus sonhos.
          </FooterCTADescription>
          <FooterCTAButtons>
            <FooterCTAButton 
              href={buildWhatsAppUrl('Quero agendar uma avaliação odontológica!')}
              {...whatsappLinkProps}
              onClick={handleFooterCTAWhatsAppClick}
            >
              <FaWhatsapp /> Agendar avaliação
            </FooterCTAButton>
          </FooterCTAButtons>
        </FooterCTAContainer>
      </FooterCTASection>

      <FooterContainer>
        <FooterContent>
          <FooterGrid>
          <FooterColumn>
            <img
              src="/logowhite.png"
              alt="Logo da Unovitta Clínicas"
              width={82}
              height={82}
              loading="lazy"
              decoding="async"
            />
            <FooterText>
              Juntos, para cuidar melhor de você. Um ambiente acolhedor, de fácil acesso, com estacionamento, consultórios amplos, modernos e bem iluminados, para promover saúde e bem estar no seu tratamento odontológico.
            </FooterText>
            <SocialLinks>
              <SocialLink href="https://pt-br.facebook.com/unovitta/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                <FaFacebook />
              </SocialLink>
              <SocialLink href="https://www.instagram.com/unovittaclinicas" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <FaInstagram />
              </SocialLink>
              <SocialLink
                href={buildWhatsAppUrl('Quero agendar uma avaliação odontológica!')}
                {...whatsappLinkProps}
                aria-label="WhatsApp"
                onClick={handleFooterSocialWhatsAppClick}
              >
                <FaWhatsapp />
              </SocialLink>
            </SocialLinks>
          </FooterColumn>

          <FooterColumn>
            <FooterTitle>Links Rápidos</FooterTitle>
            <FooterLinksList>
              <FooterLinkItem><FooterLink to="/">Início</FooterLink></FooterLinkItem>
              <FooterLinkItem><FooterLink to="/sobre/">Sobre Nós</FooterLink></FooterLinkItem>
              <FooterLinkItem><FooterLink to="/servicos/">Serviços</FooterLink></FooterLinkItem>
              <FooterLinkItem><FooterLink to="/blog/">Blog</FooterLink></FooterLinkItem>
              <FooterLinkItem><FooterLink to="/contato/">Contato</FooterLink></FooterLinkItem>
              <FooterLinkItem><FooterLink to="/privacidade/">Política de Privacidade</FooterLink></FooterLinkItem>
              <FooterLinkItem>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event('open-privacy-preferences'))}
                  style={{ background: 'none', border: 0, color: 'inherit', cursor: 'pointer', font: 'inherit', padding: 0, textAlign: 'left' }}
                >
                  Preferências de cookies
                </button>
              </FooterLinkItem>
            </FooterLinksList>
          </FooterColumn>

          {/* Column 3: Services */}
          <FooterColumn>
            <FooterTitle>Nossos Serviços</FooterTitle>
            <FooterLinksList>
              <FooterLinkItem><FooterLink to="/servicos/estetica/">Lentes de Contato Dental</FooterLink></FooterLinkItem>
              <FooterLinkItem><FooterLink to="/servicos/implantes/">Implantes Dentários</FooterLink></FooterLinkItem>
              <FooterLinkItem><FooterLink to="/servicos/alinhadores/">Alinhadores Transparentes</FooterLink></FooterLinkItem>
              <FooterLinkItem><FooterLink to="/servicos/clareamento/">Clareamento Dental</FooterLink></FooterLinkItem>
              <FooterLinkItem><FooterLink to="/servicos/alinhadores/">Ortodontia e alinhadores</FooterLink></FooterLinkItem>
            </FooterLinksList>
          </FooterColumn>

          <FooterColumn>
            <FooterTitle>Contato</FooterTitle>
            <ContactItem>
              <ContactIconWrapper>
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </ContactIconWrapper>
              <ContactText>
                <a href="https://ul.waze.com/ul?place=ChIJEzm_h9WwW5MRW5rGlInENXQ&ll=-15.66357120%2C-48.19969900&navigate=yes&utm_campaign=default&utm_source=waze_website&utm_medium=lm_share_location" target="_blank" rel="noopener noreferrer" aria-label="Endereço" onClick={() => trackDirectionsClick('footer_address')}>
                  Quadra 37, Conjunto A, lote 2 - loja 3, Vila São José<br />
                  Brazlândia, Brasília DF.
                </a>
              </ContactText>
            </ContactItem>
            <ContactItem>
              <ContactIconWrapper><FaPhoneAlt /></ContactIconWrapper>
              <ContactText>
                <a href={`tel:${TELEPHONE_LINK}`} aria-label="Ligue para nós" onClick={() => trackPhoneClick('footer_phone')}>
                  {DISPLAY_PHONE_NUMBER}
                </a>
              </ContactText>
            </ContactItem>
            <ContactItem>
              <ContactIconWrapper><FaWhatsapp /></ContactIconWrapper>
              <ContactText>
                <a
                  href={buildWhatsAppUrl('Quero agendar uma avaliação odontológica!')}
                  {...whatsappLinkProps}
                  aria-label="Agende sua avaliação via WhatsApp"
                  onClick={() => trackWhatsAppConversion('footer_contact_whatsapp', 'Agende sua avaliação via WhatsApp')}
                >
                  {DISPLAY_PHONE_NUMBER}
                </a>
              </ContactText>
            </ContactItem>
            <ContactItem>
              <ContactIconWrapper>
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </ContactIconWrapper>
              <ContactText>
                <a href="mailto:unovittaclinicas@gmail.com" rel="noopener noreferrer" onClick={() => trackEmailClick('footer_email')}>
                  unovittaclinicas@gmail.com
                </a>
              </ContactText>
            </ContactItem>
          </FooterColumn>
        </FooterGrid>

        <Copyright>
          <p>&copy; {new Date().getFullYear()} UnoVitta Clínicas. Todos os direitos reservados.</p>
          <p>Desenvolvido por Salas Tech.</p>
        </Copyright>
      </FooterContent>
    </FooterContainer>
    </>
  );
};

export default Footer;

