import { contactLink } from "../../../data/site";
import FooterLinks from "./FooterLinks";

export default function FooterContact() {
  return <FooterLinks title="Atendimento" links={[contactLink]} />;
}
