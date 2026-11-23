import { company, contactLink } from "../../data/site";
import Button from "../ui/Button";
import Container from "../ui/Container";

export default function CTA() {
  return (
    <section className="bg-(--color-primary) py-14 text-center text-white lg:py-18">
      <Container>
        <div className="mx-auto max-w-2xl">
          <h2 className="text-3xl font-bold leading-tight sm:text-4xl">
            Vamos conversar sobre seu negócio?
          </h2>
          <p className="mt-4 text-base leading-7 text-blue-50">
            Fale com a Bello Comercial sobre os produtos que você procura para sua loja ou revenda.
          </p>
          <Button href={contactLink.href} variant="inverse" className="mt-7">
            {company.cta}
          </Button>
        </div>
      </Container>
    </section>
  );
}
