import { useId } from "react";
import { ArrowRight } from "lucide-react";
import alfajores from "../../assets/images/products/alfajores-vitrine.webp";
import grissini from "../../assets/images/products/grissini-barbero.webp";
import { editorialImage } from "../../features/catalog/data";
import { catalogPath } from "../../utils/siteNavigation";
import Button from "../ui/Button";
import Container from "../ui/Container";
import "./Products.css";

// The dividers follow the edge of the photograph on top. The adjoining
// photograph extends under that edge so the joins don't expose the background.
const chocolateEdge = "M13 260C91 269 153 231 236 219C324 206 426 273 510 238C552 220 555 191 535 161";
const biscuitEdge = "M25 412C109 397 172 350 281 375C349 390 406 389 467 354C510 330 539 288 550 246";
const beerEdge = "M540 44C522 61 510 83 518 115C529 159 559 176 559 223C561 273 542 305 517 329C508 338 512 344 524 345C555 346 585 338 634 350C696 364 751 355 786 325";
const wineEdge = "M519 329C568 348 596 380 608 417C625 470 587 510 551 533C525 550 508 568 480 585";

const photos = [
  {
    id: "alfajores",
    // Photo by Agustina R Street, https://www.pexels.com/photo/17358380/
    src: alfajores,
    outline: "M21 399C104 383 174 344 284 366C369 383 424 371 477 346C529 322 574 350 605 393C646 458 613 565 498 595C384 624 285 548 183 552C96 556 54 519 21 399Z",
    frame: { x: 20, y: 334, width: 608, height: 268 },
  },
  {
    id: "vinhos",
    src: editorialImage("vinhos"),
    outline: `${wineEdge}C535 577 564 560 623 557C682 554 738 543 770 496C802 448 806 387 786 320L519 329Z`,
    edge: wineEdge,
    frame: { x: 466, y: 320, width: 332, height: 277 },
  },
  {
    id: "biscoitos",
    src: editorialImage("biscoitos"),
    outline: `${biscuitEdge}L562 191C506 249 409 239 320 214C219 187 116 255 14 251C5 300 3 383 25 412Z`,
    edge: biscuitEdge,
    frame: { x: 4, y: 190, width: 558, height: 226 },
  },
  {
    id: "chocolates",
    src: editorialImage("chocolates"),
    outline: `${chocolateEdge}C506 116 504 79 531 46C504 35 475 48 425 57C331 74 238 10 142 40C69 63 76 139 38 172C16 195 16 222 13 260Z`,
    edge: chocolateEdge,
    frame: { x: 12, y: 29, width: 542, height: 242 },
  },
  {
    id: "cervejas",
    src: editorialImage("cervejas"),
    outline: `${beerEdge}C817 281 795 243 789 184C783 124 791 59 736 35C685 13 612 21 540 44Z`,
    edge: beerEdge,
    frame: { x: 481, y: 16, width: 316, height: 347 },
  },
];

function ProductsShowcase() {
  const artworkId = useId();

  return (
    <div className="products-showcase">
      <svg
        className="products-showcase__art"
        viewBox="0 0 800 620"
        role="img"
        aria-labelledby={`${artworkId}-title`}
      >
        <title id={`${artworkId}-title`}>
          Chocolates, biscoitos, cervejas, alfajores, vinhos e grissini importados
        </title>
        <defs>
          {photos.map(({ id, outline }) => (
            <clipPath id={`${artworkId}-${id}`} key={id}>
              <path d={outline} />
            </clipPath>
          ))}
          <clipPath id={`${artworkId}-photo-base`}>
            <path d="M0 0H800V437C795 457 792 468 784 479C755 520 701 526 634 530C575 533 543 568 469 577C379 588 327 540 246 505C166 460 105 494 28 414L0 410Z" />
          </clipPath>
        </defs>

        <path
          className="products-showcase__wash"
          d="M8 229C40 179 53 171 74 104C91 46 122 10 193 14C289 19 354 73 451 52C554 30 639 0 710 18C782 36 786 106 790 166C796 228 813 275 791 336C815 433 789 521 714 553C690 563 666 566 643 568C578 573 553 607 487 616C384 630 321 587 233 547C159 512 83 532 23 431C-5 371-7 275 8 229Z"
        />

        <g clipPath={`url(#${artworkId}-photo-base)`}>
          {photos.map(({ id, src, frame, edge }) => (
            <g key={id}>
              <image
                href={src}
                preserveAspectRatio="xMidYMid slice"
                {...frame}
                clipPath={`url(#${artworkId}-${id})`}
              />
              {edge && <path className="products-showcase__divider" d={edge} />}
            </g>
          ))}
        </g>

        <path
          className="products-showcase__ribbon-blue"
          d="M28 413C100 504 166 474 244 513C326 554 379 601 475 588C547 578 578 541 638 538C705 534 757 524 784 477C763 537 712 553 644 559C582 564 552 600 482 610C383 621 321 578 238 538C165 498 87 519 28 413Z"
        />
        <path
          className="products-showcase__ribbon-light"
          d="M28 413C105 491 166 457 246 502C327 537 379 585 469 574C543 565 575 530 634 527C701 523 755 517 784 477C761 526 708 539 638 543C578 548 548 583 477 592C381 604 325 561 242 520C164 480 97 505 28 413Z"
        />

        <image
          className="products-showcase__pack"
          href={grissini}
          x="481"
          y="325"
          width="111"
          height="232"
          transform="rotate(12 536 445)"
        />
      </svg>

      <div className="products-showcase__labels" aria-hidden="true">
        <span className="products-showcase__label products-showcase__label--chocolate">Chocolates</span>
        <span className="products-showcase__label products-showcase__label--beer">Bebidas e cervejas</span>
        <span className="products-showcase__label products-showcase__label--biscuits">Biscoitos e snacks</span>
        <span className="products-showcase__label products-showcase__label--specialties">Doces e especialidades</span>
        <span className="products-showcase__label products-showcase__label--imports">Importados</span>
        <span className="products-showcase__label products-showcase__label--wine">Vinhos</span>
      </div>
    </div>
  );
}

export default function Products() {
  return (
    <section id="produtos" className="products-section" aria-labelledby="products-title">
      <Container className="products-section__layout">
        <div className="products-section__copy">
          <p className="products-section__eyebrow">Nosso portfólio</p>
          <h2 id="products-title" className="products-section__title">
            Variedade que impulsiona <span>o seu negócio.</span>
          </h2>
          <p className="products-section__description">
            Um mix completo de produtos, com marcas nacionais e importadas, qualidade,
            variedade e oportunidades para o seu negócio.
          </p>
          <Button href={catalogPath} className="products-section__cta">
            Explorar catálogo completo
            <ArrowRight aria-hidden="true" size={18} />
          </Button>
        </div>

        <ProductsShowcase />
      </Container>
    </section>
  );
}
