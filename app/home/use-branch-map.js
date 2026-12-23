'use client';

// The map behind Branches.jsx: MapLibre on OpenFreeMap (../expats/centers/map.mjs), in the page's grays and with Georgian names.
// Close centres stand together as a number and part as you come nearer. The library loads only when the section is near.
import { useEffect, useRef, useState } from 'react';
import { createMap } from '../expats/centers/map.mjs';
import s from './branches.module.css';

const BLUE = '#1e6e91'; // --blue-500; the map can't read CSS
const WORDS = {
  'NavigationControl.ZoomIn': 'მოახლოება', 'NavigationControl.ZoomOut': 'დაშორება', 'AttributionControl.ToggleAttribution': 'რუკის ავტორები', 'Map.Title': 'რუკა',
  'CooperativeGesturesHandler.WindowsHelpText': 'რუკის მასშტაბისთვის დააჭირე Ctrl-ს და გადაახვიე', 'CooperativeGesturesHandler.MacHelpText': 'რუკის მასშტაბისთვის დააჭირე ⌘-ს და გადაახვიე',
  'CooperativeGesturesHandler.MobileHelpText': 'რუკა ორი თითით გადაადგილე',
};
const at = b => [b.lng, b.lat];
const points = list => ({ type: 'FeatureCollection', features: list.map(b => ({ type: 'Feature', properties: { id: b.id }, geometry: { type: 'Point', coordinates: at(b) } })) });
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function addPins(map, list) {
  map.addSource('branches', { type: 'geojson', data: points(list), cluster: true, clusterRadius: 44, clusterMaxZoom: 13 });
  const dot = { 'circle-color': BLUE, 'circle-stroke-color': '#fff' };
  map.addLayer({ id: 'groups', type: 'circle', source: 'branches', filter: ['has', 'point_count'], paint: { ...dot, 'circle-radius': ['step', ['get', 'point_count'], 15, 5, 18, 12, 22], 'circle-stroke-width': 3 } });
  map.addLayer({ id: 'counts', type: 'symbol', source: 'branches', filter: ['has', 'point_count'], layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-font': ['Noto Sans Bold'], 'text-size': 14, 'text-allow-overlap': true }, paint: { 'text-color': '#fff' } });
  map.addLayer({ id: 'pins', type: 'circle', source: 'branches', filter: ['!', ['has', 'point_count']], paint: { ...dot, 'circle-radius': 8, 'circle-stroke-width': 3 } });
}

function show(map, lib, list, now) {
  const box = new lib.LngLatBounds();
  list.forEach(b => box.extend(at(b)));
  map.fitBounds(box, { padding: map.getContainer().clientWidth < 500 ? 36 : 64, maxZoom: 13, duration: now || calm() ? 0 : 1200 });
}

export function useBranchMap(box, { shown, active, onPick }) {
  const [api, setApi] = useState(null), pick = useRef(onPick), first = useRef(shown), drawn = useRef(null);
  useEffect(() => { pick.current = onPick; });

  useEffect(() => {
    let gone = false, map;
    const near = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      try {
        const made = await createMap(box.current, { theme: 'gray', lang: 'ka', locale: WORDS, center: [43.6, 42.1], zoom: 6 });
        map = made.map;
        if (gone) return map.remove();
        const start = () => {
          if (gone) return;
          if (innerWidth <= 760) box.current.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
          addPins(map, first.current);
          show(map, made.lib, first.current, true);
          // a finger needs more room than the dot has
          map.on('click', ({ point }) => {
            const hit = map.queryRenderedFeatures([[point.x - 10, point.y - 10], [point.x + 10, point.y + 10]], { layers: ['groups', 'pins'] })[0];
            if (!hit) return;
            if (hit.properties.id) return pick.current(hit.properties.id);
            map.getSource('branches').getClusterExpansionZoom(hit.properties.cluster_id).then(zoom => map.easeTo({ center: hit.geometry.coordinates, zoom: zoom + .4, duration: calm() ? 0 : 600 }));
          });
          for (const layer of ['groups', 'pins']) {
            map.on('mouseenter', layer, () => { map.getCanvas().style.cursor = 'pointer'; });
            map.on('mouseleave', layer, () => { map.getCanvas().style.cursor = ''; });
          }
          setApi({ map, lib: made.lib });
        };
        if (map.loaded()) start(); else map.once('load', start);
      } catch (error) { console.warn('The map did not load', error); }
    }, { rootMargin: '400px' });
    near.observe(box.current);
    return () => { gone = true; near.disconnect(); map?.remove(); drawn.current = null; setApi(null); };
  }, [box]);

  // Another region
  const key = shown.map(b => b.id).join();
  useEffect(() => {
    if (!api || drawn.current === key) return;
    const start = drawn.current === null && shown === first.current; // the map has just drawn these
    drawn.current = key;
    if (start) return;
    api.map.getSource('branches').setData(points(shown));
    show(api.map, api.lib, shown);
  }, [api, key]); // eslint-disable-line react-hooks/exhaustive-deps

  // The open one has the bank's sign in place of its dot
  useEffect(() => {
    const b = api && shown.find(x => x.id === active);
    if (!b) return;
    const el = document.createElement('div');
    el.className = s.pin;
    el.innerHTML = '<img src="/assets/savings/credo-emblem-v5.svg" alt="">';
    const pin = new api.lib.Marker({ element: el, anchor: 'center' }).setLngLat(at(b)).addTo(api.map);
    const to = { center: at(b), zoom: Math.max(15, api.map.getZoom()) };
    if (calm()) api.map.jumpTo(to); else api.map.flyTo({ ...to, duration: 1400, curve: 1.5 });
    return () => pin.remove();
  }, [api, active]); // eslint-disable-line react-hooks/exhaustive-deps
}
