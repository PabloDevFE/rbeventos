const shortcuts = Array.from(document.querySelectorAll('.event-shortcuts a'));
const sections = shortcuts.map(link => document.getElementById(link.hash.slice(1)));
let currentShortcut;

function updateCurrentShortcut() {
  const viewportLine = window.innerHeight * 0.35;
  const atPageEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const activeSection = atPageEnd
    ? sections.at(-1)
    : sections.findLast(section => section.getBoundingClientRect().top <= viewportLine) ?? sections[0];
  const nextShortcut = shortcuts[sections.indexOf(activeSection)];

  if (nextShortcut === currentShortcut) return;

  currentShortcut?.removeAttribute('aria-current');
  nextShortcut.setAttribute('aria-current', 'location');
  currentShortcut = nextShortcut;
}

window.addEventListener('scroll', updateCurrentShortcut, { passive: true });
window.addEventListener('resize', updateCurrentShortcut);
updateCurrentShortcut();

const mapElement = document.getElementById('mapa-circuito');
const mapStatus = document.getElementById('mapa-circuito-status');
const distanceControls = document.querySelector('.map-distances');

if (mapElement && window.L) {
  const leaflet = window.L;
  const starts = {
    long: { point: [-19.9568, -43.91143], label: 'Parque das Mangabeiras · referência na Rua Professor Lourenço Menicucci Sobrinho' },
    short: { point: [-19.9219968, -43.9169732], label: 'Referência aproximada na Av. Churchill' }
  };
  const finish = [-19.916778, -43.934083];
  // WGS84 bounds of the local Web Mercator basemap rendered from OpenStreetMap data.
  const basemapBounds = leaflet.latLngBounds([[-19.968, -43.997], [-19.902, -43.848]]);
  const controls = Array.from(distanceControls.querySelectorAll('button'));
  let activeDistance = 'long';
  let map;
  let startMarker;

  function markerIcon(letter, style) {
    return leaflet.divIcon({
      className: `map-pin map-pin-${style}`,
      html: letter,
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });
  }

  function fitCourse() {
    map.setMinZoom(map.getBoundsZoom(basemapBounds, true));
    map.fitBounds([starts[activeDistance].point, finish], {
      padding: [42, 42],
      maxZoom: 15,
      animate: false
    });
  }

  function showDistance(distance) {
    activeDistance = distance;
    controls.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.distance === distance)));
    if (!map) return;

    const start = starts[activeDistance];
    startMarker?.remove();
    startMarker = leaflet.marker(start.point, {
      icon: markerIcon('L', distance),
      title: start.label,
      alt: `Largada · ${start.label}`
    }).bindPopup(start.label).addTo(map);
    fitCourse();
  }

  function loadCourseMap() {
    mapStatus.textContent = 'Carregando o mapa de Belo Horizonte.';
    map = leaflet.map(mapElement, {
      scrollWheelZoom: false,
      zoomSnap: 0.25,
      maxZoom: 17,
      maxBounds: basemapBounds,
      maxBoundsViscosity: 1
    });

    const basemap = leaflet.imageOverlay(mapElement.dataset.mapImage, basemapBounds, {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">colaboradores do OpenStreetMap</a>'
    });
    basemap.once('load', () => { mapStatus.hidden = true; });
    basemap.once('error', () => {
      mapStatus.textContent = 'Não foi possível carregar o mapa. Consulte os locais pelo link abaixo.';
    });
    basemap.addTo(map);

    leaflet.marker(finish, {
      icon: markerIcon('C', 'finish'),
      title: 'Praça da Estação',
      alt: 'Chegada · Praça da Estação'
    }).bindPopup('Chegada · Praça da Estação').addTo(map);
    showDistance(activeDistance);
    map.on('resize', fitCourse);
  }

  distanceControls.hidden = false;
  controls.forEach(button => button.addEventListener('click', () => showDistance(button.dataset.distance)));
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    loadCourseMap();
  });
  observer.observe(mapElement);
}
