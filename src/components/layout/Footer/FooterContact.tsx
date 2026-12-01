import { MessageCircle } from "lucide-react";
import { contactLink } from "../../../data/site";
import FooterLinks from "./FooterLinks";

export default function FooterContact() {
  return <FooterLinks title="Atendimento" icon={MessageCircle} links={[contactLink]} />;
}
