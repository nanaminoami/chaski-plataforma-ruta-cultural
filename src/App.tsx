import { useEffect, useMemo, useState } from "react";

type Screen =
  | "welcome"
  | "explore"
  | "detail"
  | "route"
  | "book"
  | "confirmed"
  | "meeting"
  | "saved"
  | "my-routes"
  | "route-builder"
  | "custom-route"
  | "reservations";
type ExploreMode = "list" | "map";
type ExploreFilters = {
  category: string;
  query: string;
  place: string;
  date: string;
};
type Reservation = {
  experienceId: string;
  participants: number;
};
type PersonalizedRoute = {
  name: string;
  date: string;
  experienceIds: string[];
};
type IconName =
  | "arrow"
  | "back"
  | "calendar"
  | "check"
  | "chevron"
  | "clock"
  | "compass"
  | "filter"
  | "heart"
  | "home"
  | "map"
  | "minus"
  | "people"
  | "plus"
  | "search"
  | "ticket"
  | "x";

type Experience = {
  id: string;
  title: string;
  category: string;
  location: string;
  host: string;
  price: number;
  duration: string;
  date: string;
  time: string;
  spots: number;
  description: string;
  image: string;
  position?: string;
};

const IMG = {
  embroidery:
    "https://images.unsplash.com/photo-1566205092354-2393343083ec?auto=format&fit=crop&w=1200&q=85",
  threads:
    "https://images.unsplash.com/photo-1767125715251-c257c8f8cefe?auto=format&fit=crop&w=1200&q=85",
  dance:
    "https://images.unsplash.com/photo-1568805647554-0bcbfacef633?auto=format&fit=crop&w=1200&q=85",
  guitar:
    "https://images.unsplash.com/photo-1547357812-4a336d835928?auto=format&fit=crop&w=1200&q=85",
  pottery:
    "https://images.unsplash.com/photo-1595351298020-038700609878?auto=format&fit=crop&w=1200&q=85",
  stories:
    "https://images.unsplash.com/photo-1729196657109-51a7dc69473b?auto=format&fit=crop&w=1200&q=85",
  ritual:
    "https://images.unsplash.com/photo-1665506049578-0f31f55d3657?auto=format&fit=crop&w=1200&q=85",
};

const experiences: Experience[] = [
  {
    id: "bordado",
    title: "Bordado con historia",
    category: "Talleres",
    location: "Saraguro",
    host: "Elena R., anfitriona de demostración",
    price: 24,
    duration: "2 horas",
    date: "7 nov 2026",
    time: "10:00",
    spots: 6,
    description:
      "Encuentro para conocer historias alrededor del bordado y elaborar una pequeña pieza con acompañamiento.",
    image: IMG.embroidery,
    position: "center 30%",
  },
  {
    id: "movimiento",
    title: "Loja en movimiento",
    category: "Danza",
    location: "Loja",
    host: "Colectivo Patio, anfitrión de demostración",
    price: 18,
    duration: "90 minutos",
    date: "7 nov 2026",
    time: "17:00",
    spots: 8,
    description:
      "Performance breve, conversación con el colectivo y exploración guiada de movimiento.",
    image: IMG.dance,
  },
  {
    id: "cuerdas",
    title: "Cuerdas y memorias",
    category: "Música",
    location: "Loja",
    host: "Julián M., anfitrión de demostración",
    price: 15,
    duration: "90 minutos",
    date: "7 nov 2026",
    time: "19:00",
    spots: 10,
    description:
      "Encuentro musical cercano para escuchar, conversar y conocer el proceso creativo.",
    image: IMG.guitar,
  },
  {
    id: "barro",
    title: "Barro y memoria",
    category: "Talleres",
    location: "Vilcabamba",
    host: "Ana P., anfitriona de demostración",
    price: 20,
    duration: "2 horas",
    date: "8 nov 2026",
    time: "10:00",
    spots: 5,
    description: "Introducción práctica al modelado de una pieza sencilla.",
    image: IMG.pottery,
  },
  {
    id: "relatos",
    title: "Relatos del territorio",
    category: "Saberes",
    location: "Chuquiribamba",
    host: "Rosa L., anfitriona de demostración",
    price: 12,
    duration: "90 minutos",
    date: "8 nov 2026",
    time: "11:00",
    spots: 8,
    description:
      "Conversación participativa sobre memoria local, relatos y vínculos con el territorio.",
    image: IMG.stories,
  },
  {
    id: "gratitud",
    title: "Encuentro de gratitud",
    category: "Rituales",
    location: "Saraguro",
    host: "Anfitrión comunitario de demostración",
    price: 22,
    duration: "90 minutos",
    date: "14 nov 2026",
    time: "09:00",
    spots: 6,
    description:
      "Ejemplo ficticio de un encuentro cultural cuyo contenido y participación serían definidos por sus anfitriones.",
    image: IMG.ritual,
  },
];

const mapPositions: Record<string, { x: number; y: number }> = {
  Saraguro: { x: 42, y: 18 },
  Chuquiribamba: { x: 21, y: 38 },
  Loja: { x: 53, y: 51 },
  Vilcabamba: { x: 59, y: 82 },
};

const routeStops = experiences.filter((item) => item.id === "movimiento" || item.id === "cuerdas");

function shortHost(host: string) {
  return host
    .replace(", anfitrión de demostración", "")
    .replace(", anfitriona de demostración", "");
}

function Icon({
  name,
  size = 20,
  filled = false,
}: {
  name: IconName;
  size?: number;
  filled?: boolean;
}) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m14 7 5 5-5 5" />
      </>
    ),
    back: (
      <>
        <path d="m15 18-6-6 6-6" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    compass: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m15 9-2 4-4 2 2-4 4-2Z" />
      </>
    ),
    filter: (
      <>
        <path d="M4 6h16M7 12h10M10 18h4" />
      </>
    ),
    heart: (
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    ),
    home: (
      <>
        <path d="m3 11 9-8 9 8" />
        <path d="M5 10v10h14V10M9 20v-6h6v6" />
      </>
    ),
    map: (
      <>
        <path d="M12 21s7-5 7-12a7 7 0 1 0-14 0c0 7 7 12 7 12Z" />
        <circle cx="12" cy="9" r="2" />
      </>
    ),
    minus: <path d="M5 12h14" />,
    people: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
      </>
    ),
    plus: (
      <>
        <path d="M12 5v14M5 12h14" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    ticket: (
      <>
        <path d="M3 7h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4V7Z" />
        <path d="M13 7v12" />
      </>
    ),
    x: (
      <>
        <path d="m6 6 12 12M18 6 6 18" />
      </>
    ),
  };
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function CategoryIcon({ category, size = 20 }: { category: string; size?: number }) {
  const content: Record<string, React.ReactNode> = {
    Talleres: (
      <>
        <path d="M6 18 18 6M8 5l3 3M5 8l3 3M13 16l3 3M16 13l3 3" />
        <path d="M5 19h14" />
      </>
    ),
    Danza: (
      <>
        <circle cx="12" cy="5" r="2" />
        <path d="m12 7-3 5 3 3-2 5M12 10l4 3 3-2M12 15l4 5" />
      </>
    ),
    Música: (
      <>
        <path d="M9 18V6l10-2v12" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="16" cy="16" r="3" />
      </>
    ),
    Saberes: (
      <>
        <path d="M4 5.5A3.5 3.5 0 0 1 7.5 2H12v18H7.5A3.5 3.5 0 0 0 4 23V5.5ZM20 5.5A3.5 3.5 0 0 0 16.5 2H12v18h4.5A3.5 3.5 0 0 1 20 23V5.5Z" />
      </>
    ),
    Rituales: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3" />
      </>
    ),
  };
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {content[category] || content.Saberes}
    </svg>
  );
}

function Logo({ light = false }: { light?: boolean }) {
  return (
    <div className={`logo ${light ? "logo-light" : ""}`} aria-label="CHASKI">
      <svg className="logo-mark" viewBox="0 0 42 24" aria-hidden="true">
        <circle cx="5" cy="17" r="3.5" />
        <circle cx="37" cy="6" r="3.5" />
        <path d="M8.5 17C17 17 15 6 24 6h9.5" />
      </svg>
      <span>CHASKI</span>
    </div>
  );
}

function DemoNote() {
  return <div className="demo-note">Prototipo · datos de ejemplo</div>;
}

function Button({
  children,
  onClick,
  secondary = false,
  disabled = false,
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  secondary?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`button ${secondary ? "button-secondary" : ""} ${className}`}
    >
      {children}
    </button>
  );
}

function Welcome({ onStart }: { onStart: () => void }) {
  return (
    <main className="welcome" data-frame="01_Bienvenida">
      <div className="welcome-visual">
        <img src={IMG.embroidery} alt="Creadoras compartiendo un encuentro cultural" />
        <div className="welcome-shade" />
        <div className="welcome-top">
          <Logo light />
          <DemoNote />
        </div>
        <div className="route-art route-art-light">
          <span />
          <i />
          <span />
        </div>
        <div className="welcome-copy">
          <p className="eyebrow light">Rutas y experiencias de cultura viva</p>
          <h1>Descubre el arte vivo de Loja</h1>
          <p>Comparte talleres, música y encuentros con quienes mantienen viva la cultura local.</p>
        </div>
      </div>
      <div className="welcome-actions">
        <Button onClick={onStart}>
          Explorar rutas <Icon name="arrow" />
        </Button>
        <div className="value-list">
          {["Encuentros con creadores", "Grupos pequeños", "Horarios claros"].map((item) => (
            <div key={item}>
              <span>
                <Icon name="check" size={14} />
              </span>
              {item}
            </div>
          ))}
        </div>
        <p className="tagline">La cultura se vive en el camino</p>
      </div>
    </main>
  );
}

function BottomNav({
  active,
  go,
  reservation,
  hasRoute,
}: {
  active: "explore" | "routes" | "saved" | "reservations";
  go: (screen: Screen) => void;
  reservation: boolean;
  hasRoute?: boolean;
}) {
  return (
    <nav className="bottom-nav" aria-label="Navegación principal">
      <button className={active === "explore" ? "active" : ""} onClick={() => go("explore")}>
        <Icon name="compass" />
        <span>Explorar</span>
      </button>
      <button className={active === "routes" ? "active" : ""} onClick={() => go("my-routes")}>
        <span className="nav-icon">
          <Icon name="map" />
          {hasRoute && <i />}
        </span>
        <span>Mis rutas</span>
      </button>
      <button className={active === "saved" ? "active" : ""} onClick={() => go("saved")}>
        <Icon name="heart" />
        <span>Guardadas</span>
      </button>
      <button
        className={active === "reservations" ? "active" : ""}
        onClick={() => go("reservations")}
      >
        <span className="nav-icon">
          <Icon name="ticket" />
          {reservation && <i />}
        </span>
        <span>Mis reservas</span>
      </button>
    </nav>
  );
}

function ExperienceCard({
  item,
  saved,
  toggleSaved,
  open,
  featured = false,
}: {
  item: Experience;
  saved: boolean;
  toggleSaved: () => void;
  open: () => void;
  featured?: boolean;
}) {
  return (
    <article className={`experience-card ${featured ? "featured" : ""}`}>
      <button className="card-image" onClick={open} aria-label={`Abrir ${item.title}`}>
        <img src={item.image} alt="" style={{ objectPosition: item.position }} />
        {featured && <span className="featured-tag">Experiencia destacada</span>}
      </button>
      <button
        className={`save-button ${saved ? "saved" : ""}`}
        onClick={toggleSaved}
        aria-label={saved ? `Quitar ${item.title} de guardadas` : `Guardar ${item.title}`}
      >
        <Icon name="heart" filled={saved} />
      </button>
      <div className="card-content" onClick={open}>
        <p className="card-kicker">
          {item.category} <span>·</span> {item.location}
        </p>
        <h3>{item.title}</h3>
        <p className="host">{item.host}</p>
        {item.category === "Rituales" && (
          <p className="cultural-note">
            La participación y las fotografías siguen siempre las indicaciones de sus anfitriones.
          </p>
        )}
        <div className="card-meta">
          <span>
            <Icon name="calendar" size={17} />
            {item.date} · {item.time}
          </span>
          <span>
            <Icon name="clock" size={17} />
            {item.duration}
          </span>
        </div>
        <div className="price-row">
          <div>
            <strong>USD {item.price}</strong>
            <span> por persona</span>
          </div>
          <span className="spots">{item.spots} cupos</span>
        </div>
      </div>
    </article>
  );
}

function Header() {
  return (
    <header className="app-header">
      <Logo />
      <DemoNote />
    </header>
  );
}

function MapExperienceView({
  experiences: mapExperiences,
  openExperience,
}: {
  experiences: Experience[];
  openExperience: (id: string) => void;
}) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [zoom, setZoom] = useState<"province" | string>("province");
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setStatus("ready"), 450);
    return () => window.clearTimeout(timer);
  }, []);

  const selectedItem = mapExperiences.find((item) => item.id === selected);
  const grouped = mapExperiences.reduce<Record<string, Experience[]>>((result, item) => {
    (result[item.location] ||= []).push(item);
    return result;
  }, {});

  if (status === "loading") {
    return (
      <section className="map-state" aria-live="polite">
        <span className="map-loader" />
        <h2>Cargando mapa de experiencias</h2>
        <p>Estamos ubicando los encuentros de la provincia.</p>
      </section>
    );
  }

  if (status === "error") {
    return (
      <section className="map-state map-error" aria-live="polite">
        <div className="empty-icon">
          <Icon name="map" size={30} />
        </div>
        <h2>No pudimos cargar el mapa</h2>
        <p>
          Puedes reintentar o usar este esquema referencial. El catálogo y el itinerario siguen
          disponibles.
        </p>
        <div className="map-error-actions">
          <Button onClick={() => setStatus("ready")}>Reintentar mapa</Button>
          <Button secondary onClick={() => setStatus("ready")}>
            Usar esquema referencial
          </Button>
        </div>
      </section>
    );
  }

  const visibleLocations =
    zoom === "province" ? Object.entries(grouped) : [[zoom, grouped[zoom] || []] as const];

  return (
    <section className="map-explorer" aria-label="Mapa referencial de experiencias">
      <div className={`map-canvas ${zoom !== "province" ? "local-view" : ""}`}>
        <svg
          className="map-base"
          viewBox="0 0 100 100"
          role="img"
          aria-label="Esquema de Loja y su provincia"
        >
          <path
            className="province-shape"
            d="M33 3 61 8 78 27 72 48 84 67 69 95 38 91 23 72 11 48 21 24Z"
          />
          <path className="map-road primary" d="M42 18C45 29 51 38 53 51s3 22 6 31" />
          <path
            className="map-road"
            d="M21 38c13 3 20 8 32 13M53 51c-9 9-15 21-15 40M53 51c11-4 17-12 25-24"
          />
          <path
            className="map-road fine"
            d="M25 65c15-4 26-3 47 4M29 25c11 5 21 4 34 1M17 50c21 4 38 2 58-4"
          />
          <text x="73" y="18">
            Provincia de Loja
          </text>
          <text x="66" y="89">
            Mapa referencial
          </text>
        </svg>
        {visibleLocations.map(([location, items]) => {
          const base = mapPositions[location] || { x: 50, y: 50 };
          if (zoom === "province") {
            const selectedLocation = selectedItem?.location === location;
            return (
              <button
                key={location}
                className={`map-marker cluster-marker ${selectedLocation ? "selected" : ""}`}
                style={{ left: `${base.x}%`, top: `${base.y}%` }}
                onClick={() => {
                  if (items.length > 1) setZoom(location);
                  setSelected(items[0].id);
                }}
                aria-label={`${location}, ${items.length} experiencias`}
              >
                <span>{items.length}</span>
                <small>{location}</small>
              </button>
            );
          }
          return items.map((item, index) => (
            <button
              key={item.id}
              className={`map-marker experience-marker ${selected === item.id ? "selected" : ""}`}
              style={{ left: `${42 + index * 18}%`, top: `${44 + (index % 2) * 10}%` }}
              onClick={() => setSelected(item.id)}
              aria-label={`${item.title}, ${item.location}`}
            >
              <CategoryIcon category={item.category} size={17} />
              <small>{item.title}</small>
            </button>
          ));
        })}
        <div className="map-controls" aria-label="Controles de mapa">
          <button
            onClick={() => setZoom(selectedItem?.location || "Loja")}
            aria-label="Acercar mapa"
          >
            <Icon name="plus" />
          </button>
          <button onClick={() => setZoom("province")} aria-label="Alejar mapa">
            <Icon name="minus" />
          </button>
        </div>
        {zoom !== "province" && (
          <button className="fit-map" onClick={() => setZoom("province")}>
            Ver provincia completa
          </button>
        )}
        <div className="map-legend">
          <span>
            <i className="legend-dot" /> Experiencia
          </span>
          <span>
            <i className="legend-dot selected" /> Seleccionada
          </span>
          <button onClick={() => setStatus("error")}>¿Problemas con el mapa?</button>
        </div>
      </div>
      {selectedItem ? (
        <article className="map-result-card">
          <img src={selectedItem.image} alt="" />
          <div className="map-result-copy">
            <div className="map-result-title">
              <span className="category-symbol">
                <CategoryIcon category={selectedItem.category} />
              </span>
              <div>
                <p className="card-kicker">
                  {selectedItem.category} · {selectedItem.location}
                </p>
                <h2>{selectedItem.title}</h2>
              </div>
            </div>
            <p className="host">{selectedItem.host}</p>
            <div className="map-result-meta">
              <span>
                <Icon name="calendar" size={16} />
                {selectedItem.date} · {selectedItem.time}
              </span>
              <span>
                <Icon name="clock" size={16} />
                {selectedItem.duration}
              </span>
              <span>
                <Icon name="people" size={16} />
                {selectedItem.spots} cupos
              </span>
            </div>
            <div className="map-result-action">
              <p>
                <strong>USD {selectedItem.price}</strong> por persona
              </p>
              <Button onClick={() => openExperience(selectedItem.id)}>Ver experiencia</Button>
            </div>
          </div>
        </article>
      ) : (
        <div className="map-tip">
          <Icon name="map" />
          <p>
            <strong>Explora por localidad</strong>
            Selecciona un marcador para ver sus experiencias.
          </p>
        </div>
      )}
    </section>
  );
}

function RouteCard({ onOpen }: { onOpen: () => void }) {
  return (
    <article className="route-card">
      <div className="route-card-visual">
        <img src={IMG.dance} alt="" />
        <img src={IMG.guitar} alt="" />
        <span className="route-badge">
          <Icon name="map" size={15} /> Ruta · 2 paradas
        </span>
      </div>
      <div className="route-card-copy">
        <p className="card-kicker">Ruta cultural · Loja</p>
        <h3>Arte vivo de Loja</h3>
        <p>
          Un recorrido para compartir movimiento, música y conversaciones con creadores locales.
        </p>
        <div className="route-mini-stops">
          {routeStops.map((stop, index) => (
            <div key={stop.id}>
              <span>{index + 1}</span>
              <p>
                <strong>
                  {stop.time} · {stop.title}
                </strong>
                {shortHost(stop.host)} · {stop.duration} · USD {stop.price}
              </p>
            </div>
          ))}
        </div>
        <div className="route-disclaimer">
          Sugerencia de itinerario referencial. Cada experiencia conserva su propia reserva y
          precio. Traslado por cuenta del visitante.
        </div>
        <Button onClick={onOpen}>
          Ver recorrido <Icon name="arrow" />
        </Button>
      </div>
    </article>
  );
}

function Explore({
  go,
  savedIds,
  toggleSaved,
  reservation,
  mode,
  setMode,
  filters,
  setFilters,
  openExperience,
  openRoute,
  openRouteBuilder,
  hasRoute,
}: {
  go: (screen: Screen) => void;
  savedIds: Set<string>;
  toggleSaved: (id: string) => void;
  reservation: boolean;
  mode: ExploreMode;
  setMode: (mode: ExploreMode) => void;
  filters: ExploreFilters;
  setFilters: React.Dispatch<React.SetStateAction<ExploreFilters>>;
  openExperience: (id: string) => void;
  openRoute: () => void;
  openRouteBuilder: () => void;
  hasRoute: boolean;
}) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { category, query, place, date } = filters;
  const categories = ["Todas", "Talleres", "Danza", "Música", "Saberes", "Rituales"];
  const filtered = useMemo(() => {
    return experiences.filter((item) => {
      const categoryMatch = category === "Todas" || item.category === category;
      const placeMatch = place === "Todas" || item.location === place;
      const dateMatch =
        date === "Todas" ||
        (date === "7 nov 2026" && item.date === "7 nov 2026") ||
        (date === "8 nov 2026" && item.date === "8 nov 2026") ||
        (date === "14 nov 2026" && item.date === "14 nov 2026");
      const text = `${item.title} ${item.host} ${item.location}`.toLowerCase();
      return categoryMatch && placeMatch && dateMatch && text.includes(query.toLowerCase());
    });
  }, [category, place, query, date]);
  const clear = () => {
    setFilters({ category: "Todas", query: "", place: "Todas", date: "Todas" });
  };

  return (
    <main
      className="app-screen explore-screen"
      data-frame={filtered.length ? "02_Explorar" : "02E_SinResultados"}
    >
      <Header />
      <div className="explore-hero">
        <p className="location-line">
          <Icon name="map" size={17} /> Loja y su provincia
        </p>
        <h1>Encuentra tu próximo encuentro</h1>
        <div className="search-row">
          <label className="search-box">
            <Icon name="search" />
            <input
              value={query}
              onChange={(e) => setFilters((current) => ({ ...current, query: e.target.value }))}
              placeholder="Busca talleres, artistas o lugares"
              aria-label="Buscar experiencias"
            />
            {query && (
              <button
                onClick={() => setFilters((current) => ({ ...current, query: "" }))}
                aria-label="Borrar búsqueda"
              >
                <Icon name="x" size={17} />
              </button>
            )}
          </label>
          <button
            className={`filter-button ${filtersOpen ? "selected" : ""}`}
            onClick={() => setFiltersOpen(!filtersOpen)}
            aria-label="Abrir filtros"
          >
            <Icon name="filter" />
          </button>
        </div>
        <div className="category-scroll" aria-label="Categorías">
          {categories.map((item) => (
            <button
              key={item}
              className={category === item ? "selected" : ""}
              onClick={() => setFilters((current) => ({ ...current, category: item }))}
            >
              {item}
            </button>
          ))}
        </div>
        {filtersOpen && (
          <section className="filters-panel" aria-label="Filtros">
            <div>
              <label htmlFor="place">Localidad</label>
              <select
                id="place"
                value={place}
                onChange={(e) => setFilters((current) => ({ ...current, place: e.target.value }))}
              >
                <option>Todas</option>
                <option>Loja</option>
                <option>Saraguro</option>
                <option>Vilcabamba</option>
                <option>Chuquiribamba</option>
              </select>
            </div>
            <div>
              <label htmlFor="date">Fecha</label>
              <select
                id="date"
                value={date}
                onChange={(e) => setFilters((current) => ({ ...current, date: e.target.value }))}
              >
                <option>Todas</option>
                <option>7 nov 2026</option>
                <option>8 nov 2026</option>
                <option>14 nov 2026</option>
              </select>
            </div>
            <button>
              <span>Precio</span>
              <strong>USD 12–24</strong>
            </button>
          </section>
        )}
      </div>
      <div className="view-toolbar">
        <div className="view-toggle" aria-label="Cambiar vista">
          <button className={mode === "list" ? "selected" : ""} onClick={() => setMode("list")}>
            <span className="list-symbol" />
            Lista
          </button>
          <button className={mode === "map" ? "selected" : ""} onClick={() => setMode("map")}>
            <Icon name="map" size={17} />
            Mapa
          </button>
        </div>
        <span>
          {filtered.length} {filtered.length === 1 ? "resultado" : "resultados"}
        </span>
      </div>
      {filtered.length ? (
        <>
          {mode === "list" ? (
            <section className="results">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Experiencias disponibles</p>
                  <h2>
                    {filtered.length} {filtered.length === 1 ? "encuentro" : "encuentros"}
                  </h2>
                </div>
                <div className="route-art">
                  <span />
                  <i />
                  <span />
                </div>
              </div>
              <div className="experience-grid">
                {filtered.map((item, index) => (
                  <ExperienceCard
                    key={item.id}
                    item={item}
                    featured={index === 0 && category === "Todas" && place === "Todas" && !query}
                    saved={savedIds.has(item.id)}
                    toggleSaved={() => toggleSaved(item.id)}
                    open={() => openExperience(item.id)}
                  />
                ))}
              </div>
            </section>
          ) : (
            <MapExperienceView experiences={filtered} openExperience={openExperience} />
          )}
          <section className="routes-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Conecta varias experiencias</p>
                <h2>Rutas culturales</h2>
              </div>
            </div>
            <div className="route-builder-callout">
              <div className="route-builder-icon">
                <Icon name="plus" />
              </div>
              <div>
                <p className="eyebrow">Hecha por ti</p>
                <h3>Crea tu propia ruta</h3>
                <p>Combina entre 2 y 4 experiencias disponibles en una misma fecha.</p>
              </div>
              <Button onClick={openRouteBuilder}>
                {hasRoute ? "Editar mi ruta" : "Crear mi ruta"} <Icon name="arrow" />
              </Button>
            </div>
            <RouteCard onOpen={openRoute} />
          </section>
        </>
      ) : (
        <EmptyState
          icon="search"
          title="No encontramos experiencias con esos filtros"
          text="Prueba otra localidad, categoría o fecha para seguir explorando."
          button="Limpiar filtros"
          onClick={clear}
        />
      )}
      <BottomNav
        active="explore"
        go={go}
        reservation={reservation}
        hasRoute={hasRoute}
      />
    </main>
  );
}

function BackHeader({ onBack, label }: { onBack: () => void; label: string }) {
  return (
    <div className="back-header">
      <button onClick={onBack} aria-label="Volver">
        <Icon name="back" />
      </button>
      <span>{label}</span>
      <DemoNote />
    </div>
  );
}

function RouteView({
  go,
  openExperience,
}: {
  go: (screen: Screen) => void;
  openExperience: (id: string) => void;
}) {
  const [selectedStop, setSelectedStop] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [mapScale, setMapScale] = useState(1);

  return (
    <main className="app-screen route-screen" data-frame="02G_RutaCultural">
      <BackHeader onBack={() => go("explore")} label="Rutas culturales" />
      <header className="route-header">
        <div>
          <p className="eyebrow">Ruta cultural · Loja</p>
          <h1>Arte vivo de Loja</h1>
          <p>
            Un recorrido para compartir movimiento, música y conversaciones con creadores locales.
          </p>
        </div>
        <span className="reference-tag">Recorrido referencial · 2 paradas</span>
      </header>
      <div className="route-layout">
        <section className="route-map-panel" aria-label="Mapa del recorrido">
          <div className={`route-map scale-${mapScale}`}>
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <path
                className="city-block"
                d="M8 21h24v21H8zM40 9h25v30H40zM73 18h19v25H73zM12 55h28v30H12zM49 49h18v38H49zM76 55h17v29H76z"
              />
              <path className="city-road" d="M0 48h100M36 0v100M70 0v100M0 15h100M0 90h100" />
              <path className="route-line" d="M29 62C45 58 56 43 73 34" />
            </svg>
            {routeStops.map((stop, index) => (
              <button
                key={stop.id}
                className={`route-marker stop-${index + 1} ${selectedStop === index ? "selected" : ""}`}
                onClick={() => {
                  setSelectedStop(index);
                  setExpanded(true);
                }}
                aria-label={`Parada ${index + 1}: ${stop.title}`}
              >
                <span>{index + 1}</span>
                <small>{stop.title}</small>
              </button>
            ))}
            <span className="start-label">Inicio</span>
            <span className="end-label">Final</span>
            <div className="map-controls">
              <button onClick={() => setMapScale(Math.min(2, mapScale + 1))} aria-label="Acercar">
                <Icon name="plus" />
              </button>
              <button onClick={() => setMapScale(Math.max(1, mapScale - 1))} aria-label="Alejar">
                <Icon name="minus" />
              </button>
            </div>
            <button className="fit-map" onClick={() => setMapScale(1)}>
              Ver ruta completa
            </button>
          </div>
          <p className="map-caption">
            Esquema referencial. Las ubicaciones de los espacios son puntos de demostración; no
            representa navegación ni tiempos de traslado verificados.
          </p>
        </section>
        <section className={`itinerary-panel ${expanded ? "expanded" : ""}`}>
          <button
            className="sheet-handle"
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
          >
            <span />
            <strong>Itinerario · 2 paradas</strong>
            <Icon name="chevron" size={18} />
          </button>
          <div className="itinerary-heading">
            <p className="eyebrow">Sábado, 7 de noviembre de 2026</p>
            <h2>Tu recorrido</h2>
            <p>Cada parada se reserva por separado y mantiene su propio precio.</p>
          </div>
          <div className="itinerary-list">
            {routeStops.map((stop, index) => (
              <article
                key={stop.id}
                className={`itinerary-stop ${selectedStop === index ? "selected" : ""}`}
                onClick={() => {
                  setSelectedStop(index);
                  setMapScale(2);
                }}
              >
                <button
                  className="stop-number"
                  onClick={() => {
                    setSelectedStop(index);
                    setMapScale(2);
                  }}
                  aria-label={`Seleccionar parada ${index + 1}`}
                >
                  {index + 1}
                </button>
                <div>
                  <p>
                    {index === 0 ? "Inicio" : "Final"} · {stop.time}
                  </p>
                  <h3>{stop.title}</h3>
                  <span>{shortHost(stop.host)}</span>
                  <div>
                    <span>
                      <Icon name="clock" size={15} />
                      {stop.duration}
                    </span>
                    <strong>USD {stop.price} por persona</strong>
                  </div>
                  <button className="text-action" onClick={() => openExperience(stop.id)}>
                    Ver parada <Icon name="arrow" size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
          <div className="transfer-note">
            <Icon name="map" />
            <p>
              <strong>Información de traslado</strong>
              Traslado entre paradas por cuenta del visitante. Confirma los puntos de encuentro al
              reservar.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

function CompactDetail({
  item,
  go,
  saved,
  toggleSaved,
}: {
  item: Experience;
  go: (screen: Screen) => void;
  saved: boolean;
  toggleSaved: () => void;
}) {
  return (
    <main className="app-screen detail-screen" data-frame="02A_Detalle">
      <div className="detail-photo">
        <img src={item.image} alt={`Experiencia ${item.title}`} />
        <div className="photo-gradient" />
        <BackHeader onBack={() => go("explore")} label="Explorar" />
        <button
          className={`save-button detail-save ${saved ? "saved" : ""}`}
          onClick={toggleSaved}
          aria-label={saved ? "Quitar de guardadas" : "Guardar experiencia"}
        >
          <Icon name="heart" filled={saved} />
        </button>
      </div>
      <div className="detail-content compact-detail">
        <p className="card-kicker">
          {item.category} · {item.location}
        </p>
        <h1>{item.title}</h1>
        <div className="detail-summary">
          <div>
            <strong>USD {item.price}</strong>
            <span>por persona</span>
          </div>
          <div>
            <Icon name="clock" />
            <span>
              <strong>{item.duration}</strong>Duración
            </span>
          </div>
          <div>
            <Icon name="people" />
            <span>
              <strong>{item.spots} cupos</strong>Disponibles
            </span>
          </div>
        </div>
        <section className="simple-host">
          <span className="category-symbol">
            <CategoryIcon category={item.category} size={25} />
          </span>
          <div>
            <p className="eyebrow">Anfitrión</p>
            <h2>{shortHost(item.host)}</h2>
            <p>Anfitrión de demostración</p>
          </div>
        </section>
        <section className="detail-section">
          <p className="eyebrow">Lo que vas a vivir</p>
          <h2>Un encuentro cercano con creadores locales</h2>
          <p>{item.description}</p>
        </section>
        <section className="date-block">
          <p className="eyebrow">Fecha y encuentro</p>
          <h2>{item.date === "7 nov 2026" ? "Sábado, 7 de noviembre de 2026" : item.date}</h2>
          <div>
            <Icon name="clock" />
            <span>
              <strong>{item.time}</strong> · duración {item.duration}
            </span>
          </div>
          <div>
            <Icon name="map" />
            <span>
              <strong>Punto de encuentro · ubicación de demostración</strong>
              <br />
              {item.location}, Loja
            </span>
          </div>
          <p className="travel-note">
            La ubicación es referencial. Recibirás el punto de encuentro de demostración al
            confirmar.
          </p>
        </section>
      </div>
      <div className="sticky-action">
        <div>
          <span>Desde</span>
          <strong>USD {item.price}</strong>
        </div>
        <Button onClick={() => go("book")}>Reservar experiencia</Button>
      </div>
    </main>
  );
}

function Detail({
  item,
  go,
  saved,
  toggleSaved,
}: {
  item: Experience;
  go: (screen: Screen) => void;
  saved: boolean;
  toggleSaved: () => void;
}) {
  if (item.id !== "bordado") {
    return <CompactDetail item={item} go={go} saved={saved} toggleSaved={toggleSaved} />;
  }
  return (
    <main className="app-screen detail-screen" data-frame="02A_Detalle">
      <div className="detail-photo">
        <img src={IMG.embroidery} alt="Elena y participantes en un encuentro de bordado" />
        <div className="photo-gradient" />
        <BackHeader onBack={() => go("explore")} label="Explorar" />
        <button
          className={`save-button detail-save ${saved ? "saved" : ""}`}
          onClick={toggleSaved}
          aria-label={saved ? "Quitar de guardadas" : "Guardar experiencia"}
        >
          <Icon name="heart" filled={saved} />
        </button>
      </div>
      <div className="detail-content">
        <p className="card-kicker">Talleres · Saraguro</p>
        <h1>Bordado con historia</h1>
        <div className="detail-summary">
          <div>
            <strong>USD 24</strong>
            <span>por persona</span>
          </div>
          <div>
            <Icon name="clock" />
            <span>
              <strong>2 horas</strong>Duración
            </span>
          </div>
          <div>
            <Icon name="people" />
            <span>
              <strong>6 cupos</strong>Disponibles
            </span>
          </div>
        </div>
        <section className="host-profile">
          <img src={IMG.threads} alt="" />
          <div>
            <p className="eyebrow">Tu anfitriona</p>
            <h2>Elena R.</h2>
            <p>Anfitriona de demostración</p>
          </div>
        </section>
        <p>
          Elena compartirá historias alrededor del bordado, su proceso creativo y el cuidado detrás
          de cada pieza.
        </p>
        <section className="detail-section">
          <p className="eyebrow">La experiencia</p>
          <h2>Lo que vas a vivir</h2>
          <div className="timeline">
            {[
              [
                "01",
                "Bienvenida y conversación",
                "Conoce a Elena y las historias que acompañan su práctica.",
              ],
              [
                "02",
                "Materiales y puntadas",
                "Explora hilos, color y técnicas básicas con guía cercana.",
              ],
              [
                "03",
                "Crea una pequeña pieza",
                "Borda a tu ritmo y llévate tu creación al finalizar.",
              ],
            ].map(([n, title, text]) => (
              <div key={n}>
                <span>{n}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="included-card">
          <span className="included-icon">
            <Icon name="check" />
          </span>
          <div>
            <h3>Materiales incluidos</h3>
            <p>Tela, hilos, aguja y bastidor para elaborar una pequeña pieza.</p>
            <strong>No necesitas experiencia previa.</strong>
          </div>
        </section>
        <section className="date-block">
          <p className="eyebrow">Fecha y encuentro</p>
          <h2>Sábado, 7 de noviembre de 2026</h2>
          <div>
            <Icon name="clock" />
            <span>
              <strong>10:00</strong> · duración 2 horas
            </span>
          </div>
          <div>
            <Icon name="map" />
            <span>
              <strong>Taller de Elena · ubicación de demostración</strong>
              <br />
              Saraguro, Loja
            </span>
          </div>
          <p className="travel-note">
            La actividad empieza en Saraguro. El traslado desde Loja corre por cuenta del visitante.
          </p>
        </section>
      </div>
      <div className="sticky-action">
        <div>
          <span>Desde</span>
          <strong>USD 24</strong>
        </div>
        <Button onClick={() => go("book")}>Reservar experiencia</Button>
      </div>
    </main>
  );
}

function Booking({
  item,
  go,
  onConfirm,
}: {
  item: Experience;
  go: (screen: Screen) => void;
  onConfirm: (people: number) => void;
}) {
  const [date, setDate] = useState<"available" | "full">("available");
  const [people, setPeople] = useState(2);
  const full = date === "full";
  return (
    <main className="app-screen booking-screen" data-frame={full ? "02F_SinCupos" : "02B_Reservar"}>
      <BackHeader onBack={() => go("detail")} label="Volver al detalle" />
      <div className="panel-heading">
        <p className="eyebrow">Reserva de demostración</p>
        <h1>Elige cuándo vivirla</h1>
        <p>
          Selecciona fecha y participantes. No solicitaremos datos personales ni se realizará ningún
          cobro.
        </p>
      </div>
      <section className="booking-summary">
        <img src={item.image} alt="" />
        <div>
          <p>
            {item.category} · {item.location}
          </p>
          <h2>{item.title}</h2>
          <span>con {shortHost(item.host)}</span>
        </div>
      </section>
      <section className="booking-section">
        <div className="number-title">
          <span>1</span>
          <h2>Fecha y horario</h2>
        </div>
        <button
          className={`date-option ${date === "available" ? "selected" : ""}`}
          onClick={() => setDate("available")}
        >
          <span className="radio" />
          <div>
            <strong>{item.date === "7 nov 2026" ? "Sábado, 7 de noviembre" : item.date}</strong>
            <span>
              {item.time} · {item.spots} cupos disponibles
            </span>
          </div>
          <span className="status-ok">Disponible</span>
        </button>
        {item.id === "bordado" && (
          <button
            className={`date-option ${date === "full" ? "selected full" : ""}`}
            onClick={() => setDate("full")}
          >
            <span className="radio" />
            <div>
              <strong>Sábado, 14 de noviembre</strong>
              <span>10:00 · 0 cupos</span>
            </div>
            <span>Sin cupos</span>
          </button>
        )}
        {full && (
          <div className="no-spots">
            <strong>Esta fecha ya no tiene cupos</strong>
            <p>Elige la fecha disponible para continuar con tu reserva.</p>
            <button onClick={() => setDate("available")}>
              Volver al 7 de noviembre <Icon name="arrow" size={17} />
            </button>
          </div>
        )}
      </section>
      <section className="booking-section">
        <div className="number-title">
          <span>2</span>
          <h2>Participantes</h2>
        </div>
        <div className="counter-row">
          <div>
            <strong>¿Cuántas personas?</strong>
            <span>Máximo {item.spots} participantes</span>
          </div>
          <div className="counter">
            <button
              disabled={people === 1}
              onClick={() => setPeople(Math.max(1, people - 1))}
              aria-label="Quitar participante"
            >
              <Icon name="minus" />
            </button>
            <strong>{people}</strong>
            <button
              disabled={people === item.spots}
              onClick={() => setPeople(Math.min(item.spots, people + 1))}
              aria-label="Añadir participante"
            >
              <Icon name="plus" />
            </button>
          </div>
        </div>
      </section>
      <section className="total-card">
        <div>
          <span>
            USD {item.price} × {people} {people === 1 ? "participante" : "participantes"}
          </span>
          <strong>USD {item.price * people}</strong>
        </div>
        <hr />
        <div className="grand-total">
          <span>Total</span>
          <strong>USD {item.price * people}</strong>
        </div>
        <p>Reserva de demostración. No se realizará ningún cobro.</p>
      </section>
      <div className="booking-action">
        <div>
          <span>Total</span>
          <strong>USD {item.price * people}</strong>
        </div>
        <Button disabled={full} onClick={() => onConfirm(people)}>
          Confirmar reserva
        </Button>
      </div>
    </main>
  );
}

function Confirmed({
  go,
  item,
  participants,
}: {
  go: (screen: Screen) => void;
  item: Experience;
  participants: number;
}) {
  return (
    <main className="app-screen confirmation" data-frame="03_Confirmacion">
      <div className="confirmation-top">
        <Logo light />
        <DemoNote />
      </div>
      <div className="success-mark">
        <span>
          <Icon name="check" size={32} />
        </span>
        <i />
        <i />
      </div>
      <p className="eyebrow light">Reserva confirmada</p>
      <h1>¡Tu experiencia está reservada!</h1>
      <p className="confirmation-lead">
        Ya tienes un lugar para encontrarte con el arte vivo de {item.location}.
      </p>
      <section className="ticket-card">
        <div className="ticket-image">
          <img src={item.image} alt="" />
          <span>
            {item.category} · {item.location}
          </span>
        </div>
        <div className="ticket-content">
          <h2>{item.title}</h2>
          <p>con {shortHost(item.host)}</p>
          <div className="ticket-details">
            <div>
              <Icon name="calendar" />
              <span>
                <small>Fecha</small>
                <strong>{item.date === "7 nov 2026" ? "7 de noviembre de 2026" : item.date}</strong>
              </span>
            </div>
            <div>
              <Icon name="clock" />
              <span>
                <small>Hora</small>
                <strong>{item.time}</strong>
              </span>
            </div>
            <div>
              <Icon name="people" />
              <span>
                <small>Participantes</small>
                <strong>
                  {participants} {participants === 1 ? "persona" : "personas"}
                </strong>
              </span>
            </div>
            <div>
              <Icon name="ticket" />
              <span>
                <small>Total</small>
                <strong>USD {participants * item.price}</strong>
              </span>
            </div>
          </div>
          <div className="demo-code">
            <span>Código de reserva</span>
            <strong>DEMO-CH-0711</strong>
          </div>
          <div className="meeting">
            <Icon name="map" />
            <p>
              <strong>Punto de encuentro · ubicación de demostración</strong>
              <br />
              {item.location}, Loja
            </p>
          </div>
          <p className="arrival">Te recomendamos llegar 10 minutos antes.</p>
        </div>
      </section>
      <div className="confirmation-actions">
        <Button secondary onClick={() => go("meeting")}>
          <Icon name="map" /> Ver punto de encuentro
        </Button>
        <Button onClick={() => go("reservations")}>Ver mis reservas</Button>
        <Button secondary onClick={() => go("explore")}>
          Seguir explorando
        </Button>
        <p>Reserva de demostración. No se realizó ningún cobro.</p>
      </div>
    </main>
  );
}

function MeetingPoint({ item, go }: { item: Experience; go: (screen: Screen) => void }) {
  return (
    <main className="app-screen meeting-screen" data-frame="03A_PuntoEncuentro">
      <BackHeader onBack={() => go("confirmed")} label="Volver a la reserva" />
      <header className="meeting-header">
        <p className="eyebrow">Tu próxima experiencia</p>
        <h1>Punto de encuentro</h1>
        <p>Consulta la referencia antes de tu visita. No es necesario compartir tu ubicación.</p>
      </header>
      <section className="meeting-map">
        <svg viewBox="0 0 100 100" aria-label={`Mapa referencial de ${item.location}`}>
          <path
            className="city-block"
            d="M8 21h24v21H8zM40 9h25v30H40zM73 18h19v25H73zM12 55h28v30H12zM49 49h18v38H49zM76 55h17v29H76z"
          />
          <path className="city-road" d="M0 48h100M36 0v100M70 0v100M0 15h100M0 90h100" />
        </svg>
        <div className="meeting-pin">
          <Icon name="map" size={25} />
          <span>Ubicación de demostración</span>
        </div>
        <div className="map-controls">
          <button aria-label="Acercar">
            <Icon name="plus" />
          </button>
          <button aria-label="Alejar">
            <Icon name="minus" />
          </button>
        </div>
      </section>
      <section className="meeting-card">
        <img src={item.image} alt="" />
        <div>
          <p className="card-kicker">
            {item.category} · {item.location}
          </p>
          <h2>{item.title}</h2>
          <p>con {shortHost(item.host)}</p>
          <div className="meeting-meta">
            <span>
              <Icon name="calendar" />
              {item.date} · {item.time}
            </span>
            <span>
              <Icon name="map" />
              Punto de encuentro · ubicación de demostración
            </span>
          </div>
          <p className="arrival-callout">
            Llega 10 minutos antes para iniciar el encuentro con calma.
          </p>
          <Button onClick={() => go("confirmed")}>Regresar a la reserva</Button>
        </div>
      </section>
      <p className="map-caption">
        Mapa referencial. No representa una dirección real ni navegación verificada.
      </p>
    </main>
  );
}

function EmptyState({
  icon,
  title,
  text,
  button,
  onClick,
}: {
  icon: IconName;
  title: string;
  text: string;
  button: string;
  onClick: () => void;
}) {
  return (
    <section className="empty-state">
      <div className="empty-icon">
        <Icon name={icon} size={30} />
      </div>
      <h1>{title}</h1>
      <p>{text}</p>
      <Button onClick={onClick}>{button}</Button>
    </section>
  );
}

function Saved({
  go,
  savedIds,
  toggleSaved,
  reservation,
  hasRoute,
  openExperience,
}: {
  go: (screen: Screen) => void;
  savedIds: Set<string>;
  toggleSaved: (id: string) => void;
  reservation: boolean;
  hasRoute: boolean;
  openExperience: (id: string) => void;
}) {
  const savedExperiences = experiences.filter((item) => savedIds.has(item.id));
  return (
    <main className="app-screen library-screen" data-frame="02C_Guardadas">
      <Header />
      <div className="library-heading">
        <p className="eyebrow">Tu selección</p>
        <h1>Experiencias guardadas</h1>
        <p>Vuelve a los encuentros que quieres vivir.</p>
      </div>
      {savedExperiences.length ? (
        <section className="results saved-results">
          <div className="experience-grid">
            {savedExperiences.map((item) => (
              <ExperienceCard
                key={item.id}
                item={item}
                saved
                toggleSaved={() => toggleSaved(item.id)}
                open={() => openExperience(item.id)}
              />
            ))}
          </div>
          <p className="remove-hint">
            <Icon name="heart" filled size={16} /> Toca el corazón para quitarla de guardadas.
          </p>
        </section>
      ) : (
        <EmptyState
          icon="heart"
          title="Aún no guardaste experiencias"
          text="Marca el corazón en las actividades que quieras recordar."
          button="Explorar experiencias"
          onClick={() => go("explore")}
        />
      )}
      <BottomNav active="saved" go={go} reservation={reservation} hasRoute={hasRoute} />
    </main>
  );
}

function RouteBuilder({
  go,
  currentRoute,
  onSave,
}: {
  go: (screen: Screen) => void;
  currentRoute: PersonalizedRoute | null;
  onSave: (route: PersonalizedRoute) => void;
}) {
  const dates = [...new Set(experiences.map((item) => item.date))].filter(
    (item) => experiences.filter((experience) => experience.date === item).length >= 2,
  );
  const [date, setDate] = useState(currentRoute?.date || dates[0]);
  const [name, setName] = useState(currentRoute?.name || "Mi camino por Loja");
  const [selectedIds, setSelectedIds] = useState<string[]>(currentRoute?.experienceIds || []);
  const available = experiences.filter((item) => item.date === date);
  const selected = experiences.filter((item) => selectedIds.includes(item.id));
  const total = selected.reduce((sum, item) => sum + item.price, 0);

  const changeDate = (nextDate: string) => {
    setDate(nextDate);
    setSelectedIds([]);
  };

  const toggleStop = (id: string) => {
    setSelectedIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length === 4) return current;
      return [...current, id];
    });
  };

  return (
    <main className="app-screen builder-screen" data-frame="04_CrearRuta">
      <BackHeader onBack={() => go(currentRoute ? "my-routes" : "explore")} label="Crear una ruta" />
      <header className="builder-header">
        <p className="eyebrow">Tu recorrido, a tu ritmo</p>
        <h1>Diseña tu ruta cultural</h1>
        <p>Elige una fecha y conecta las experiencias que quieres vivir.</p>
      </header>

      <section className="builder-step">
        <div className="number-title">
          <span>1</span>
          <div>
            <h2>Elige una fecha</h2>
            <p>Mostraremos experiencias que puedes combinar ese día.</p>
          </div>
        </div>
        <div className="builder-date-options">
          {dates.map((item) => (
            <button
              key={item}
              className={date === item ? "selected" : ""}
              onClick={() => changeDate(item)}
            >
              <Icon name="calendar" size={17} />
              {item}
            </button>
          ))}
        </div>
      </section>

      <section className="builder-step">
        <div className="number-title builder-title-row">
          <span>2</span>
          <div>
            <h2>Selecciona tus paradas</h2>
            <p>Elige entre 2 y 4 experiencias.</p>
          </div>
          <strong>{selectedIds.length}/4</strong>
        </div>
        <div className="builder-experiences">
          {available.map((item) => {
            const isSelected = selectedIds.includes(item.id);
            const disabled = !isSelected && selectedIds.length === 4;
            return (
              <button
                key={item.id}
                className={isSelected ? "selected" : ""}
                onClick={() => toggleStop(item.id)}
                disabled={disabled}
                aria-pressed={isSelected}
              >
                <img src={item.image} alt="" />
                <div>
                  <p>{item.time} · {item.location}</p>
                  <h3>{item.title}</h3>
                  <span>{item.duration} · USD {item.price}</span>
                </div>
                <i>{isSelected ? <Icon name="check" size={15} /> : <Icon name="plus" size={15} />}</i>
              </button>
            );
          })}
        </div>
      </section>

      <section className="builder-step route-name-step">
        <div className="number-title">
          <span>3</span>
          <div>
            <h2>Dale un nombre</h2>
            <p>Así podrás encontrarla en Mis rutas.</p>
          </div>
        </div>
        <label>
          Nombre de la ruta
          <input
            value={name}
            maxLength={42}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ej. Mi sábado de arte vivo"
          />
        </label>
      </section>

      <aside className="builder-summary">
        <div>
          <span>{selectedIds.length} {selectedIds.length === 1 ? "parada" : "paradas"}</span>
          <strong>Desde USD {total}</strong>
        </div>
        <Button
          disabled={selectedIds.length < 2 || !name.trim()}
          onClick={() => onSave({ name: name.trim(), date, experienceIds: selectedIds })}
        >
          Guardar mi ruta
        </Button>
        {selectedIds.length < 2 && <p>Selecciona al menos 2 experiencias para continuar.</p>}
      </aside>
    </main>
  );
}

function MyRoutes({
  go,
  route,
  reservation,
}: {
  go: (screen: Screen) => void;
  route: PersonalizedRoute | null;
  reservation: boolean;
}) {
  const stops = route
    ? experiences.filter((item) => route.experienceIds.includes(item.id))
    : [];

  return (
    <main className="app-screen library-screen" data-frame="04A_MisRutas">
      <Header />
      <div className="library-heading">
        <p className="eyebrow">Tu camino</p>
        <h1>Mis rutas</h1>
        <p>Organiza experiencias culturales en un recorrido hecho por ti.</p>
      </div>
      {route ? (
        <section className="personal-route-list">
          <article className="personal-route-card">
            <div className="personal-route-images">
              {stops.slice(0, 3).map((item) => <img key={item.id} src={item.image} alt="" />)}
              <span><Icon name="map" size={15} /> Ruta personal</span>
            </div>
            <div className="personal-route-copy">
              <p className="card-kicker">{route.date} · {stops.length} paradas</p>
              <h2>{route.name}</h2>
              <div className="route-mini-stops">
                {stops.map((stop, index) => (
                  <div key={stop.id}>
                    <span>{index + 1}</span>
                    <p><strong>{stop.time} · {stop.title}</strong>{stop.location} · USD {stop.price}</p>
                  </div>
                ))}
              </div>
              <div className="personal-route-actions">
                <Button onClick={() => go("custom-route")}>
                  <Icon name="map" /> Explorar en mapa
                </Button>
                <Button secondary onClick={() => go("route-builder")}>Editar ruta</Button>
              </div>
            </div>
          </article>
        </section>
      ) : (
        <EmptyState
          icon="map"
          title="Aún no creaste una ruta"
          text="Combina tus experiencias favoritas en un recorrido para una misma fecha."
          button="Crear mi primera ruta"
          onClick={() => go("route-builder")}
        />
      )}
      <BottomNav
        active="routes"
        go={go}
        reservation={reservation}
        hasRoute={Boolean(route)}
      />
    </main>
  );
}

function CustomRoute({
  go,
  route,
  openExperience,
}: {
  go: (screen: Screen) => void;
  route: PersonalizedRoute;
  openExperience: (id: string) => void;
}) {
  const stops = experiences.filter((item) => route.experienceIds.includes(item.id));
  const total = stops.reduce((sum, item) => sum + item.price, 0);
  const [view, setView] = useState<"map" | "itinerary">("map");
  const [selectedStop, setSelectedStop] = useState(0);
  const mapStops = stops.map((stop, index) => {
    const base = mapPositions[stop.location] || { x: 50, y: 50 };
    const repeatedLocation = stops
      .slice(0, index)
      .filter((item) => item.location === stop.location).length;
    return {
      stop,
      x: Math.min(88, base.x + repeatedLocation * 9),
      y: Math.min(88, base.y + repeatedLocation * 6),
    };
  });
  const selected = stops[selectedStop] || stops[0];
  const routePoints = mapStops.map((item) => `${item.x},${item.y}`).join(" ");

  return (
    <main className="app-screen custom-route-screen" data-frame="04B_RutaPersonal">
      <BackHeader onBack={() => go("my-routes")} label="Mi ruta" />
      <header className="custom-route-hero">
        <div>
          <p className="eyebrow">Ruta personalizada · {route.date}</p>
          <h1>{route.name}</h1>
          <p>{stops.length} encuentros elegidos por ti para vivir la cultura local.</p>
        </div>
        <Button secondary onClick={() => go("route-builder")}>Editar ruta</Button>
      </header>
      <section className="custom-route-overview">
        <div><Icon name="calendar" /><span><small>Fecha</small><strong>{route.date}</strong></span></div>
        <div><Icon name="map" /><span><small>Recorrido</small><strong>{stops.length} paradas</strong></span></div>
        <div><Icon name="ticket" /><span><small>Valor estimado</small><strong>USD {total}</strong></span></div>
      </section>
      <div className="custom-route-toolbar">
        <div className="view-toggle" aria-label="Cambiar vista de la ruta">
          <button className={view === "map" ? "selected" : ""} onClick={() => setView("map")}>
            <Icon name="map" size={17} /> Mapa
          </button>
          <button
            className={view === "itinerary" ? "selected" : ""}
            onClick={() => setView("itinerary")}
          >
            <span className="list-symbol" /> Itinerario
          </button>
        </div>
        <span>{stops.length} paradas</span>
      </div>
      {view === "map" ? (
        <section className="personal-route-map-section" aria-label="Mapa de mi ruta">
          <div className="personal-route-map">
            <svg
              className="map-base"
              viewBox="0 0 100 100"
              role="img"
              aria-label="Esquema referencial de la ruta personalizada"
            >
              <path
                className="province-shape"
                d="M33 3 61 8 78 27 72 48 84 67 69 95 38 91 23 72 11 48 21 24Z"
              />
              <path className="map-road primary" d="M42 18C45 29 51 38 53 51s3 22 6 31" />
              <path
                className="map-road"
                d="M21 38c13 3 20 8 32 13M53 51c-9 9-15 21-15 40M53 51c11-4 17-12 25-24"
              />
              <polyline className="personal-route-line" points={routePoints} />
            </svg>
            {mapStops.map(({ stop, x, y }, index) => (
              <button
                key={stop.id}
                className={`personal-map-marker ${selectedStop === index ? "selected" : ""}`}
                style={{ left: `${x}%`, top: `${y}%` }}
                onClick={() => setSelectedStop(index)}
                aria-label={`Parada ${index + 1}: ${stop.title}`}
              >
                <span>{index + 1}</span>
                <small>{stop.location}</small>
              </button>
            ))}
            <div className="personal-map-legend">
              <span><i /> Ruta referencial</span>
              <span>Toca una parada para explorarla</span>
            </div>
          </div>
          <p className="map-caption">
            Esquema referencial sin direcciones ni navegación verificada. La línea indica el orden
            de las experiencias, no una vía de traslado.
          </p>
          {selected && (
            <article className="personal-map-result">
              <img src={selected.image} alt="" />
              <div>
                <p className="card-kicker">
                  Parada {selectedStop + 1} · {selected.time} · {selected.location}
                </p>
                <h2>{selected.title}</h2>
                <span>{selected.duration} · USD {selected.price} por persona</span>
                <button onClick={() => openExperience(selected.id)}>
                  Ver experiencia <Icon name="arrow" size={16} />
                </button>
              </div>
            </article>
          )}
        </section>
      ) : (
      <section className="custom-itinerary">
        <div className="section-heading">
          <div><p className="eyebrow">Tu selección</p><h2>Itinerario</h2></div>
        </div>
        {stops.map((stop, index) => (
          <article key={stop.id} className="custom-stop">
            <div className="custom-stop-number"><span>{index + 1}</span></div>
            <img src={stop.image} alt="" />
            <div className="custom-stop-copy">
              <p>{index === 0 ? "Inicio" : index === stops.length - 1 ? "Final" : "Siguiente"} · {stop.time}</p>
              <h3>{stop.title}</h3>
              <span>{stop.location} · {stop.duration}</span>
              <div>
                <strong>USD {stop.price} por persona</strong>
                <button onClick={() => openExperience(stop.id)}>Ver experiencia <Icon name="arrow" size={15} /></button>
              </div>
            </div>
          </article>
        ))}
        <div className="transfer-note custom-transfer">
          <Icon name="map" />
          <p><strong>Recorrido referencial</strong>Verifica horarios y puntos de encuentro al reservar. Los traslados son por cuenta del visitante.</p>
        </div>
      </section>
      )}
    </main>
  );
}

function Reservations({
  go,
  hasReservation,
  item,
  participants,
  hasRoute,
}: {
  go: (screen: Screen) => void;
  hasReservation: boolean;
  item: Experience;
  participants: number;
  hasRoute: boolean;
}) {
  return (
    <main className="app-screen library-screen" data-frame="02D_MisReservas">
      <Header />
      <div className="library-heading">
        <p className="eyebrow">Tu camino</p>
        <h1>Mis reservas</h1>
        <p>Aquí encontrarás tus próximos encuentros.</p>
      </div>
      {hasReservation ? (
        <section className="reservation-list">
          <article className="reservation-card">
            <div className="reservation-image">
              <img src={item.image} alt="" />
              <span>
                <Icon name="check" size={14} /> Confirmada
              </span>
            </div>
            <div className="reservation-content">
              <p className="card-kicker">
                {item.category} · {item.location}
              </p>
              <h2>{item.title}</h2>
              <p>con {shortHost(item.host)}</p>
              <div>
                <span>
                  <Icon name="calendar" size={17} />
                  {item.date} · {item.time}
                </span>
                <span>
                  <Icon name="people" size={17} />
                  {participants} {participants === 1 ? "participante" : "participantes"}
                </span>
              </div>
              <div className="reservation-total">
                <span>Total</span>
                <strong>USD {participants * item.price}</strong>
              </div>
              <div className="reservation-actions">
                <button onClick={() => go("meeting")}>
                  <Icon name="map" size={17} /> Ver punto de encuentro
                </button>
                <button onClick={() => go("confirmed")}>
                  Consultar detalles <Icon name="chevron" size={17} />
                </button>
              </div>
            </div>
          </article>
        </section>
      ) : (
        <EmptyState
          icon="ticket"
          title="Aún no tienes reservas"
          text="Cuando confirmes una experiencia, aparecerá aquí con todos sus detalles."
          button="Encontrar una experiencia"
          onClick={() => go("explore")}
        />
      )}
      <BottomNav active="reservations" go={go} reservation={hasReservation} hasRoute={hasRoute} />
    </main>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [personalizedRoute, setPersonalizedRoute] = useState<PersonalizedRoute | null>(null);
  const [selectedExperienceId, setSelectedExperienceId] = useState("bordado");
  const [exploreMode, setExploreMode] = useState<ExploreMode>("list");
  const [filters, setFilters] = useState<ExploreFilters>({
    category: "Todas",
    query: "",
    place: "Todas",
    date: "Todas",
  });
  const selectedExperience =
    experiences.find((item) => item.id === selectedExperienceId) || experiences[0];
  const reservedExperience =
    experiences.find((item) => item.id === reservation?.experienceId) || selectedExperience;

  const go = (next: Screen) => {
    setScreen(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openExperience = (id: string) => {
    setSelectedExperienceId(id);
    go("detail");
  };

  const toggleSaved = (id: string) => {
    setSavedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  useEffect(() => {
    document.title = "CHASKI · Cultura viva de Loja";
  }, []);

  return (
    <div className="prototype-shell">
      {screen === "welcome" && <Welcome onStart={() => go("explore")} />}
      {screen === "explore" && (
        <Explore
          go={go}
          savedIds={savedIds}
          toggleSaved={toggleSaved}
          reservation={Boolean(reservation)}
          mode={exploreMode}
          setMode={setExploreMode}
          filters={filters}
          setFilters={setFilters}
          openExperience={openExperience}
          openRoute={() => go("route")}
          openRouteBuilder={() => go("route-builder")}
          hasRoute={Boolean(personalizedRoute)}
        />
      )}
      {screen === "route" && <RouteView go={go} openExperience={openExperience} />}
      {screen === "route-builder" && (
        <RouteBuilder
          go={go}
          currentRoute={personalizedRoute}
          onSave={(route) => {
            setPersonalizedRoute(route);
            go("my-routes");
          }}
        />
      )}
      {screen === "my-routes" && (
        <MyRoutes go={go} route={personalizedRoute} reservation={Boolean(reservation)} />
      )}
      {screen === "custom-route" && personalizedRoute && (
        <CustomRoute go={go} route={personalizedRoute} openExperience={openExperience} />
      )}
      {screen === "detail" && (
        <Detail
          item={selectedExperience}
          go={go}
          saved={savedIds.has(selectedExperience.id)}
          toggleSaved={() => toggleSaved(selectedExperience.id)}
        />
      )}
      {screen === "book" && (
        <Booking
          item={selectedExperience}
          go={go}
          onConfirm={(people) => {
            setReservation({ experienceId: selectedExperience.id, participants: people });
            go("confirmed");
          }}
        />
      )}
      {screen === "confirmed" && (
        <Confirmed
          go={go}
          item={reservedExperience}
          participants={reservation?.participants || 2}
        />
      )}
      {screen === "meeting" && <MeetingPoint item={reservedExperience} go={go} />}
      {screen === "saved" && (
        <Saved
          go={go}
          savedIds={savedIds}
          toggleSaved={toggleSaved}
          reservation={Boolean(reservation)}
          hasRoute={Boolean(personalizedRoute)}
          openExperience={openExperience}
        />
      )}
      {screen === "reservations" && (
        <Reservations
          go={go}
          hasReservation={Boolean(reservation)}
          item={reservedExperience}
          participants={reservation?.participants || 2}
          hasRoute={Boolean(personalizedRoute)}
        />
      )}
    </div>
  );
}
