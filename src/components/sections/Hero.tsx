import Container from "../ui/Container";
import Stats from "../ui/Stats";
import BrandShowcase from "./BrandShowcase";
import { company, contactChannels, contactLink } from "../../data/site";
import "./Hero.css";

const whatsApp = contactChannels.find(({ label }) => label.trim().toLowerCase() === "whatsapp");

export default function Hero() {
  return <section id="inicio" className="institutional-hero" aria-labelledby="institutional-hero-title">
    <Container className="institutional-hero__layout">
      <div className="institutional-hero__copy">
        <span className="institutional-hero__badge">Distribuidor</span>
        <h1 id="institutional-hero-title">Distribuindo qualidade</h1>
        <p>Soluções para o abastecimento da sua loja em alimentos e bebidas, atendendo lojistas e revendedores.</p>
        <div className="institutional-hero__actions">
          <a className="institutional-hero__primary" href={contactLink.href}>{company.cta}</a>
          {whatsApp && <a className="institutional-hero__whatsapp" href={whatsApp.href}><img src="/images/whatsapp.svg" width={22} height={22} alt="" aria-hidden="true" />Falar no WhatsApp</a>}
        </div>
      </div>
      <BrandShowcase />
      <div className="institutional-hero__stats"><Stats /></div>
    </Container>
  </section>;
}
