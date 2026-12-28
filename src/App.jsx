import { transitionView } from './transitionView';
import ScrollGallery from './ScrollGallery';
import { useScrollReveal } from './useScrollReveal';
import { usePageScroll } from './usePageScroll';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowUp, ArrowRight, ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Search,
  X,
} from 'lucide-react';
import { siteData } from './data/siteData';

const NAV_SECTIONS = [
  { id: 'inicio', label: 'Início' },
  { id: 'servicos', label: 'Serviços' },
  { id: 'produtos', label: 'Produtos' },
  { id: 'sobre-nos', label: 'Sobre nós' },
  { id: 'fale-conosco', label: 'Contato' },
];


function buildProductWhatsappHref(productName) {
  const msg = encodeURIComponent(`Olá! Gostaria de consultar o produto: ${productName}`);
  return `https://api.whatsapp.com/send?phone=5567998313165&text=${msg}`;
}

function MaskedText({ children }) {
  return (
    <span className="text-mask">
      <span>{children}</span>
    </span>
  );
}

function photoTarget(src) {
  return document.querySelector('.lightbox__img') ||
    Array.from(document.querySelectorAll('.story img')).find(img => img.getAttribute('src') === src);
}

export default function App() {
  useScrollReveal();
  const [heroIndex, setHeroIndex] = useState(0);
  const [activeSection, setActiveSection] = useState('inicio');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [galleryTab, setGalleryTab] = useState('todos');

  const [selectedCategory, setSelectedCategory] = useState('todos');
  const [searchQuery, setSearchQuery] = useState('');

  const [lightbox, updateLightbox] = useState(null);
  const setLightbox = useCallback((value) => {
    if (value === null) {
      const src = lightbox.items[lightbox.index].src;
      transitionView(() => updateLightbox(null), () => photoTarget(src), 'photo');
    } else {
      transitionView(() => updateLightbox(value), '.lightbox__img', 'photo');
    }
  }, [lightbox]);
  const scrollToSection = usePageScroll(Boolean(lightbox));
  const [showBackToTop, setShowBackToTop] = useState(false);

  const heroPhotos = [
    { ...siteData.heroPhotos[8], title: 'Tratamento e', highlight: 'polimento de pisos', copy: 'Recuperamos o brilho e protegemos o piso da sua casa, empresa ou condomínio em Mato Grosso do Sul.' },
    { ...siteData.heroPhotos[7], title: 'Manutenção', highlight: 'predial', copy: 'Cuidamos da limpeza, dos reparos e da conservação de imóveis residenciais e comerciais.' },
    { ...siteData.heroPhotos[6], title: 'Produtos para', highlight: 'pisos e piscinas', copy: 'Encontre produtos de limpeza, proteção e manutenção para cada tipo de superfície.' },
  ];
  const activeHero = heroPhotos[heroIndex];

  const allProducts = useMemo(
    () =>
      siteData.productCategories.flatMap((cat) =>
        cat.items.map((item) => ({
          ...item,
          categoryId: cat.id,
          categoryName: cat.name,
        })),
      ),
    [],
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allProducts.filter((item) => {
      const matchesCat =
        selectedCategory === 'todos' || item.categoryId === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.categoryName.toLowerCase().includes(q)
      );
    });
  }, [allProducts, selectedCategory, searchQuery]);

  const activeCategoryMeta = useMemo(
    () => siteData.productCategories.find((c) => c.id === selectedCategory) || null,
    [selectedCategory],
  );

  const activeServiceGallery = useMemo(() => {
    if (galleryTab === 'todos') return siteData.services.flatMap(service => service.gallery);
    const svc = siteData.services.find((s) => s.id === galleryTab) || siteData.services[0];
    return svc.gallery;
  }, [galleryTab]);

  const changeCategory = (id) => {
    setSelectedCategory(id);
    setSearchQuery('');
  };

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 560);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: 0.01 },
    );

    for (const sec of NAV_SECTIONS) {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightbox(null);
      } else if (e.key === 'ArrowRight' && lightbox.items.length > 1) {
        setLightbox((prev) =>
          prev
            ? { ...prev, index: (prev.index + 1) % prev.items.length }
            : null,
        );
      } else if (e.key === 'ArrowLeft' && lightbox.items.length > 1) {
        setLightbox((prev) =>
          prev
            ? {
                ...prev,
                index: (prev.index - 1 + prev.items.length) % prev.items.length,
              }
            : null,
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox, setLightbox]);

  const handleSelectBrand = (categoryKey) => {
    changeCategory(categoryKey);
    scrollToSection('produtos');
  };

  const openLightbox = (items, index) => {
    transitionView(() => updateLightbox({ items, index }), () => photoTarget(items[index].src), 'photo');
  };

  const prevHero = () => {
    transitionView(() => setHeroIndex((i) => (i - 1 + heroPhotos.length) % heroPhotos.length), '.showcase', 'feature');
  };

  const nextHero = () => {
    transitionView(() => setHeroIndex((i) => (i + 1) % heroPhotos.length), '.showcase', 'feature');
  };


  return (
    <>
      <header className="site-header">
        <div className="container site-header__inner">
          <a
            href="#inicio"
            className="site-brand"
            aria-label="Ekipe Serviços, voltar ao início"
          >
            <img
              src={siteData.brand.logo.src}
              alt="Ekipe Serviços"
              className="site-brand__logo"
              width="124"
              height="44"
            />
          </a>

          <nav className="site-nav" aria-label="Navegação principal">
            {NAV_SECTIONS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="site-nav__link"
                aria-current={activeSection === item.id ? 'location' : undefined}
              >
                {item.label}
              </a>
            ))}
            <span className="site-nav__divider" aria-hidden="true" />
            {['Webmail', 'Portal'].map(label => (
              <a
                key={label}
                href={siteData.contact.external[label.toLowerCase()]}
                className="site-nav__link site-nav__external"
                target="_blank"
                rel="noopener noreferrer"
              >
                {label} <ExternalLink size={14} aria-hidden="true" />
              </a>
            ))}
          </nav>

          <div className="site-header__actions">
            <a
              href={siteData.contact.whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="btn btn--secondary btn--compact"
            >
              <MessageCircle size={18} aria-hidden="true" /> Fale conosco
            </a>

            <button
              type="button"
              className="menu-toggle"
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="mobile-drawer" aria-label="Navegação mobile">
            <div className="container mobile-drawer__list">
              {NAV_SECTIONS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="mobile-drawer__link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </a>
              ))}
              <a
                href={siteData.contact.external.webmail}
                target="_blank"
                rel="noreferrer"
                className="mobile-drawer__link"
              >
                Webmail
                <ExternalLink size={16} aria-hidden="true" />
              </a>
              <a
                href={siteData.contact.external.portal}
                target="_blank"
                rel="noreferrer"
                className="mobile-drawer__link"
              >
                Portal
                <ExternalLink size={16} aria-hidden="true" />
              </a>
            </div>
          </nav>
        )}
      </header>

      <main>

        <section id="inicio" className="showcase" aria-label="Soluções Ekipe">
          <img className="cover" key={activeHero.id} src={activeHero.src} alt={activeHero.alt} fetchPriority="high" />
          <div className="container showcase-inner">
            <div className="pitch" aria-live="polite">
              <div className="eyebrow">Ekipe Serviços</div>
              <h1>{activeHero.title}<br/><span>{activeHero.highlight}</span></h1>
              <p>{activeHero.copy}</p>
              <div className="choices">
                <a className="quote" href={siteData.contact.whatsappHref} target="_blank" rel="noreferrer">Solicitar orçamento <ArrowRight size={20}/></a>
                <a className="browse" href={heroIndex === 2 ? '#servicos' : '#produtos'}>{heroIndex === 2 ? 'Ver serviços' : 'Ver produtos'}</a>
              </div>
            </div>
            <div className="switcher">
              <div className="progress">0{heroIndex+1}<span><i style={{width: ((heroIndex+1)/heroPhotos.length*100)+'%'}}/></span>03</div>
              <button onClick={prevHero} aria-label="Destaque anterior"><ArrowLeft/></button>
              <button onClick={nextHero} aria-label="Próximo destaque"><ArrowRight/></button>
            </div>
          </div>
        </section>
        <section id="marcas">
          <div className="container partners">
            <h2>Marcas que<br/> representamos</h2>
            <div className="brands-grid">
              {siteData.representedBrands.map((brand) => (
                <button
                  key={brand.id}
                  type="button"
                  className="brand-tile"
                  onClick={() => handleSelectBrand(brand.categoryKey)}
                  aria-label={`Ver linha de produtos relacionada a ${brand.name}`}
                >
                  <img
                    src={brand.src}
                    alt={brand.name}
                    className="brand-tile__img"
                    loading="lazy"
                    width="170"
                    height="62"
                  />

                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 3. SERVIÇOS — Split Cards + Interactive Gallery Switcher */}
        <section id="servicos" className="section">
          <div className="container">
            <div className="section-head">
              <h2 className="section-head__title"><MaskedText>Nossos serviços</MaskedText></h2>
              <p className="lead section-head__lead">
                Recuperação de pisos e revestimentos, limpeza e
                conservação de imóveis.
              </p>
            </div>

            <div className="services-grid">
              {siteData.services.map((svc) => (
                <article key={svc.id} className="service-card">
                  <div className="service-card__media">
                    <img
                      src={svc.image}
                      alt={svc.imageAlt}
                      loading="lazy"
                      width="640"
                      height="400"
                    />
                  </div>
                  <div className="service-card__body">
                    <h3 className="service-card__title"><MaskedText>{svc.title}</MaskedText></h3>
                    <div className="service-card__rule" aria-hidden="true" />
                    <dl className="service-card__list">
                      {svc.details.map((d) => (
                        <div key={d.label} className="service-card__item">
                          <dt>{d.label}</dt>
                          <dd>{d.text}</dd>
                        </div>
                      ))}
                    </dl>
                    <div className="service-card__footer">
                      <button
                        type="button"
                        className="btn btn--secondary btn--compact"
                        onClick={() => {
                          setGalleryTab(svc.id);
                          scrollToSection('galeria-servicos');
                        }}
                      >
                        Ver galeria ({svc.gallery.length} fotos)
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div id="galeria-servicos" className="gallery-block">
              <div className="gallery-header">
                <h3><MaskedText>Registros de serviços executados</MaskedText></h3>
                <div className="segmented" role="tablist" aria-label="Filtrar galeria de serviços">
                  <button type="button" role="tab" className="segmented__btn" aria-selected={galleryTab === 'todos'} onClick={() => transitionView(() => setGalleryTab('todos'), '#galeria-servicos .story-stage')}>Todos</button>
                  {siteData.services.map((svc) => (
                    <button
                      key={svc.id}
                      type="button"
                      role="tab"
                      aria-selected={galleryTab === svc.id}
                      className="segmented__btn"
                      onClick={() => transitionView(() => setGalleryTab(svc.id), '#galeria-servicos .story-stage')}
                    >
                      {svc.title}
                      <span className="segmented__count">{svc.gallery.length}</span>
                    </button>
                  ))}
                </div>
              </div>

              <ScrollGallery label="Serviços" next="#produtos">
                {activeServiceGallery.map((photo, idx) => (
                  <button
                    key={photo.id}
                    type="button"
                    className="gallery-tile"
                    aria-label={`Ampliar ${photo.alt}`}
                    onClick={() =>
                      openLightbox(
                        activeServiceGallery.map((p) => ({ src: p.src, title: p.alt })),
                        idx,
                      )
                    }
                  >
                    {idx === 3 && <span>+{activeServiceGallery.length - 4} fotos</span>}
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      loading="lazy"
                      width="360"
                      height="270"
                    />
                  </button>
                ))}
              </ScrollGallery>
            </div>
          </div>
        </section>

        {/* 4. PRODUTOS — Filterable Distributor Catalogue */}
        <section id="produtos" className="section section--band">
          <div className="container">
            <div className="section-head">
              <h2 className="section-head__title"><MaskedText>Nossos produtos</MaskedText></h2>
              <p className="lead section-head__lead">
                Escolha uma linha ou busque pelo nome do produto. Consulte preços e disponibilidade pelo WhatsApp.
              </p>
            </div>

            <div className="catalog-intro">
              <div className="catalog-intro__badge">
                <img
                  src={siteData.brand.distribuidores.src}
                  alt="Somos Distribuidores no MS"
                  className="catalog-intro__stamp"
                  loading="lazy"
                  width="114"
                  height="64"
                />
                <div className="catalog-intro__text">
                  <h3 className="catalog-intro__title"><MaskedText>Distribuição oficial no Mato Grosso do Sul</MaskedText></h3>
                  <p className="catalog-intro__sub">
                    {allProducts.length} itens disponíveis entre Pisoclean, Genco, HidroAll,
                    Organicoat, MOR e acessórios de piscina.
                  </p>
                </div>
              </div>

              <div className="catalog-search">
                <Search size={18} className="catalog-search__icon" aria-hidden="true" />
                <label htmlFor="product-search" className="visually-hidden">
                  Buscar produto por nome ou marca
                </label>
                <input
                  id="product-search"
                  type="search"
                  className="catalog-search__input"
                  placeholder="Buscar produto ou marca..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSelectedCategory('todos');
                    setSearchQuery(e.target.value);
                  }}
                />
              </div>
            </div>

            <div className="catalog-tabs" role="tablist" aria-label="Categorias de produtos">
              {siteData.productCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat.id}
                  className="catalog-tab"
                  onClick={() => transitionView(() => changeCategory(cat.id), '#produtos .story-stage')}
                >
                  {cat.name}
                  <span className="catalog-tab__count">{cat.items.length}</span>
                </button>
              ))}
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === 'todos'}
                className="catalog-tab"
                onClick={() => transitionView(() => changeCategory('todos'), '#produtos .story-stage')}
              >
                Todos os produtos
                <span className="catalog-tab__count">{allProducts.length}</span>
              </button>
            </div>

            {activeCategoryMeta && (
              <div className="category-banner">
                <div className="category-banner__info">
                  <img
                    src={activeCategoryMeta.banner}
                    alt={activeCategoryMeta.name}
                    className="category-banner__logo"
                    loading="lazy"
                    width="150"
                    height="52"
                  />
                  <p className="category-banner__tagline">{activeCategoryMeta.tagline}</p>
                </div>
                <span className="hero__counter">
                  {filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'item' : 'itens'}
                </span>
              </div>
            )}

            {filteredProducts.length === 0 ? (
              <div className="catalog-empty">
                <p>Nenhum produto encontrado para &ldquo;{searchQuery}&rdquo;.</p>
              </div>
            ) : (
              <ScrollGallery products label="Produtos" next="#sobre-nos">
                  {filteredProducts.map((product, idx) => (
                    <article key={`${product.categoryId}-${product.name}`} className="product-card">
                      <button
                        type="button"
                        className="product-card__media"
                        aria-label={`Ampliar imagem de ${product.name}`}
                        onClick={() =>
                          openLightbox(
                            filteredProducts.map((p) => ({
                              src: p.src,
                              title: `${p.name} (${p.categoryName})`,
                            })),
                            idx,
                          )
                        }
                      >
                        <img
                          src={product.src}
                          alt={product.name}
                          loading="lazy"
                          width="220"
                          height="176"
                        />
                      </button>
                      <div className="product-card__body">
                        <span className="product-card__category">{product.categoryName}</span>
                        <h3 className="product-card__name">{product.name}</h3>
                        <a
                          href={buildProductWhatsappHref(product.name)}
                          target="_blank"
                          rel="noreferrer"
                          className="product-card__action"
                        >
                          <MessageCircle size={15} aria-hidden="true" />
                          Consultar disponibilidade
                        </a>
                      </div>
                    </article>
                  ))}
                </ScrollGallery>
            )}
          </div>
        </section>

        {/* 5. SOBRE NÓS — Brand Committed Band + Figures */}
        <section id="sobre-nos" className="section section--tight section--brand">
          <div className="container">
            <div className="about-grid">
              <div className="about-copy">
                <div className="about-copy__rule" aria-hidden="true" />
                <h2 className="section-head__title"><MaskedText>Quem somos</MaskedText></h2>
                {siteData.about.bio.map((paragraph) => (
                  <p key={paragraph} className="about-copy__p">
                    {paragraph}
                  </p>
                ))}
                <div>
                  <a
                    href={siteData.contact.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--primary"
                  >
                    <MessageCircle size={18} aria-hidden="true" />
                    Falar com a equipe
                  </a>
                </div>
              </div>

              <div className="about-copy">
                <h3 className="section-head__title"><MaskedText>Nossa trajetória em números</MaskedText></h3>
                <p className="section-head__lead">
                  Resultados construídos com atendimento técnico próximo e execução
                  especializada em todo o estado.
                </p>
                <div className="stats-row">
                  {siteData.about.stats.map((stat) => (
                    <div key={stat.label} className="stat-item">
                      <span className="stat-item__value">{stat.value}</span>
                      <span className="stat-item__label">{stat.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. CLIENTES — 3x3 Balanced Logo Wall */}
        <section id="clientes" className="section section--tight">
          <div className="container">
            <div className="section-head">
              <h2 className="section-head__title"><MaskedText>Nossos clientes</MaskedText></h2>
              <p className="lead section-head__lead">
                Empresas, redes varejistas, incorporadoras e fabricantes que confiam na
                Ekipe Serviços.
              </p>
            </div>

            <div className="clients-grid">
              {siteData.clients.map((client) => (
                <div key={client.id} className="client-tile">
                  <img
                    src={client.src}
                    alt={client.name}
                    loading="lazy"
                    width="190"
                    height="58"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. FALE CONOSCO — Contact Details + Google Map */}
        <section id="fale-conosco" className="section section--tight section--band">
          <div className="container">
            <div className="contact-grid">
              <div className="contact-panel">
                <div className="section-head section-head--stack" style={{ marginBottom: 0 }}>
                  <h2 className="section-head__title"><MaskedText>Fale conosco</MaskedText></h2>
                  <p className="lead section-head__lead">
                    Dúvidas sobre tratamento de pisos ou pedidos de produtos? Fale direto
                    com nosso atendimento em Fátima do Sul.
                  </p>
                </div>

                <dl className="contact-list">
                  <div className="contact-item">
                    <Phone size={20} className="contact-item__icon" aria-hidden="true" />
                    <div className="contact-item__content">
                      <dt>Telefone e WhatsApp</dt>
                      <dd>
                        <a
                          href={siteData.contact.whatsappHref}
                          target="_blank"
                          rel="noreferrer"
                          className="contact-item__link"
                        >
                          {siteData.contact.phoneDisplay}
                        </a>
                      </dd>
                    </div>
                  </div>

                  <div className="contact-item">
                    <Mail size={20} className="contact-item__icon" aria-hidden="true" />
                    <div className="contact-item__content">
                      <dt>E-mail</dt>
                      <dd>
                        <a
                          href={`mailto:${siteData.contact.email}`}
                          className="contact-item__link"
                        >
                          {siteData.contact.email}
                        </a>
                      </dd>
                    </div>
                  </div>

                  <div className="contact-item">
                    <MapPin size={20} className="contact-item__icon" aria-hidden="true" />
                    <div className="contact-item__content">
                      <dt>Endereço</dt>
                      <dd>{siteData.contact.address}</dd>
                    </div>
                  </div>

                  <div className="contact-item">
                    <Clock size={20} className="contact-item__icon" aria-hidden="true" />
                    <div className="contact-item__content">
                      <dt>Horário de atendimento</dt>
                      <dd>{siteData.contact.hours}</dd>
                    </div>
                  </div>
                </dl>

                <div className="contact-socials">
                  <a
                    href={siteData.contact.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--primary btn--compact"
                  >
                    <MessageCircle size={16} aria-hidden="true" />
                    Conversar no WhatsApp
                  </a>
                  <a
                    href={siteData.contact.social.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--secondary btn--compact"
                  >
                    Instagram
                    <ExternalLink size={14} aria-hidden="true" />
                  </a>
                  <a
                    href={siteData.contact.social.facebook}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--secondary btn--compact"
                  >
                    Facebook
                    <ExternalLink size={14} aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="contact-map">
                <iframe
                  title="Localização da Ekipe Serviços em Fátima do Sul, MS"
                  src={siteData.contact.mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="site-footer__top">
            <div className="site-footer__brand">
              <img
                src={siteData.brand.logo.src}
                alt="Ekipe Serviços"
                className="site-footer__logo"
                loading="lazy"
                width="135"
                height="48"
              />
              <p className="site-footer__desc">
                Tratamento e restauração de pisos, manutenção predial e distribuição de
                produtos em Fátima do Sul e todo o Mato Grosso do Sul.
              </p>
            </div>

            <div className="site-footer__col">
              <span className="site-footer__heading">Navegação</span>
              <ul className="site-footer__links">
                {NAV_SECTIONS.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`} className="site-footer__link">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="site-footer__col">
              <span className="site-footer__heading">Acesso e contato</span>
              <ul className="site-footer__links">
                <li>
                  <a
                    href={siteData.contact.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="site-footer__link"
                  >
                    WhatsApp: {siteData.contact.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${siteData.contact.email}`} className="site-footer__link">
                    {siteData.contact.email}
                  </a>
                </li>
                <li>
                  <a
                    href={siteData.contact.external.webmail}
                    target="_blank"
                    rel="noreferrer"
                    className="site-footer__link"
                  >
                    Webmail
                  </a>
                </li>
                <li>
                  <a
                    href={siteData.contact.external.portal}
                    target="_blank"
                    rel="noreferrer"
                    className="site-footer__link"
                  >
                    Portal
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="site-footer__bottom">
            <span>Copyright © 2026 Ekipe Serviços</span>
            <a
              href={siteData.contact.external.credit}
              target="_blank"
              rel="noreferrer"
              className="site-footer__credit"
            >
              Powered by Alfa T.I.
            </a>
          </div>
        </div>
      </footer>

      {showBackToTop && (
        <button
          type="button"
          className="back-to-top"
          aria-label="Voltar ao topo"
          onClick={() => scrollToSection('inicio')}
        >
          <ArrowUp size={20} />
        </button>
      )}

      {lightbox && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.items[lightbox.index].title}
          onClick={() => setLightbox(null)}
        >
          <div className="lightbox__dialog" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox__header">
              <span className="lightbox__title">
                {lightbox.items[lightbox.index].title}
              </span>
              <button
                type="button"
                className="icon-btn"
                aria-label="Fechar visualização"
                onClick={() => setLightbox(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="lightbox__body">
              <img
                src={lightbox.items[lightbox.index].src}
                alt={lightbox.items[lightbox.index].title}
                className="lightbox__img"
              />
            </div>

            {lightbox.items.length > 1 && (
              <div className="lightbox__footer">
                <button
                  type="button"
                  className="btn btn--secondary btn--compact"
                  onClick={() =>
                    setLightbox((prev) => ({
                      ...prev,
                      index:
                        (prev.index - 1 + prev.items.length) % prev.items.length,
                    }))
                  }
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                  Anterior
                </button>
                <span className="hero__counter">
                  {lightbox.index + 1} / {lightbox.items.length}
                </span>
                <button
                  type="button"
                  className="btn btn--secondary btn--compact"
                  onClick={() =>
                    setLightbox((prev) => ({
                      ...prev,
                      index: (prev.index + 1) % prev.items.length,
                    }))
                  }
                >
                  Próxima
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
