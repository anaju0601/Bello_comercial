import { lazy, Suspense, useState } from "react";
import Header from "./components/layout/Header";
import BrandIntro from "./components/layout/BrandIntro/BrandIntro";
import Footer from "./components/layout/Footer";
import Hero from "./components/sections/Hero";
import Differentials from "./components/sections/Differentials";
import Products from "./components/sections/Products";
import About from "./components/sections/About";
import Structure from "./components/sections/Structure";
import Regions from "./features/regions/Regions";
import Process from "./components/sections/Process";
import Partners from "./components/sections/Partners";
import Contact from "./components/sections/Contact";
import "./styles/animations.css";
import { isCatalogPath } from "./utils/siteNavigation";

const CatalogPage = lazy(() => import("./features/catalog/CatalogPage"));

export default function App() {
  const [serviceLocation, setServiceLocation] = useState("");
  const [locationRequest, setLocationRequest] = useState(0);

  function consultLocation(location: string) {
    setServiceLocation(location);
    setLocationRequest(request => request + 1);
  }

  return (
    <>
      <Header />
      <BrandIntro />
      {isCatalogPath() ? (
        <Suspense fallback={<main className="min-h-[60vh] px-6 py-20" aria-busy="true"><p role="status">Carregando catálogo…</p></main>}>
          <CatalogPage />
        </Suspense>
      ) : <main>
        <Hero />
        <Differentials />
        <Products />
        <About />
        <Structure />
        <Regions onConsultLocation={consultLocation} />
        <Process />
        <Partners />
        <Contact serviceLocation={serviceLocation} onServiceLocationChange={setServiceLocation} locationRequest={locationRequest} />
      </main>}
      <Footer />
    </>
  );
}
