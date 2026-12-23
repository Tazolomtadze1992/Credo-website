const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";
const WORKER_URL = "/vendor/maplibre-gl-worker-6.16.0.mjs";

let lib;
function loadMaplibre() {
  lib ??= import("maplibre-gl").then((mod) => {
    const m = ((mod ).default ?? mod) ;
    m.setWorkerUrl(WORKER_URL);
    return m;
  });
  return lib;
}

const C = {
  bg: "#eef3f5", park: "#e2ebe5", water: "#cddfe8", residential: "#e9eff2", wood: "#e0e9e3", building: "#e2e8eb", buildingLine: "#d6dee3",
  minor: "#ffffff", major: "#ffffff", casing: "#d7e0e5", rail: "#dbe3e7", boundary: "#b4c2ca",
  text: "#7d8a93", halo: "#eef3f5", place: "#2c4553",
};

const NAME = ["coalesce", ["get", "name:en"], ["get", "name_en"], ["get", "name:latin"], ["get", "name_int"], ["get", "name"]];

let style;
/* Fetches the base style once and recolors every layer by what it draws */
function loadStyle() {
  style ??= fetch(STYLE_URL)
    .then((r) => r.json())
    .then((s) => {
      const paint = (l, k, v) => {
        l.paint = { ...l.paint, [k]: v };
      };
      const layers = (s.layers ).filter(
        (l) => !/shield|aeroway|railway_.*dashline|ice_shelf|glacier/.test(l.id) && l.type !== "raster" && l.type !== "hillshade",
      );
      for (const l of layers) {
        const id = l.id;
        if (l.type === "background") paint(l, "background-color", C.bg);
        else if (id === "park") paint(l, "fill-color", C.park);
        else if (id === "water") paint(l, "fill-color", C.water);
        else if (id === "waterway") paint(l, "line-color", C.water);
        else if (id.startsWith("landuse")) paint(l, "fill-color", C.residential);
        else if (id.startsWith("landcover")) paint(l, "fill-color", C.wood);
        else if (id === "building") {
          paint(l, "fill-color", C.building);
          paint(l, "fill-outline-color", C.buildingLine);
        } else if (l.type === "line" && /casing/.test(id)) paint(l, "line-color", C.casing);
        else if (l.type === "line" && /rail/.test(id)) paint(l, "line-color", C.rail);
        else if (l.type === "line" && /boundary/.test(id)) paint(l, "line-color", C.boundary);
        else if (l.type === "line" && /highway_(major|motorway)|road/.test(id)) paint(l, "line-color", C.major);
        else if (l.type === "line" && /highway|path/.test(id)) paint(l, "line-color", C.minor);
        else if (l.type === "fill" && /road|pier/.test(id)) paint(l, "fill-color", C.bg);
        if (l.type === "symbol") {
          l.layout = { ...l.layout, "text-field": NAME };
          const place = /label_(city|town|country|state)/.test(id);
          paint(l, "text-color", place ? C.place : C.text);
          paint(l, "text-halo-color", C.halo);
          paint(l, "text-halo-width", 1.2);
          paint(l, "text-halo-blur", 0);
          if (l.layout["icon-image"]) l.layout = { ...l.layout, "icon-image": "" };
        }
      }
      s.layers = layers ;
      return s;
    });
  return style;
}

/* Creates a map in `container`; resolves with { map, lib } */
export async function createMap(container, options) {
  const [m, s] = await Promise.all([loadMaplibre(), loadStyle()]);
  const map = new m.Map({
    container,
    style: s,
    attributionControl: { compact: true },
    cooperativeGestures: true,
    dragRotate: false,
    pitchWithRotate: false,
    touchPitch: false,
    fadeDuration: 0,
    ...options,
  });
  map.addControl(new m.NavigationControl({ showCompass: false }), "bottom-right");
  return { map, lib: m };
}
