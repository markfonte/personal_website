const palettes = {
  light: {
    land: "#F8EEEA", park: "#DDE8CF", airport: "#EBDFDC", runway: "#FFFFFF", water: "#B7D8E0",
    street: "#FFFFFF", highway: "#F3CFC9", building: "#E8C9C5", tower: "#D79FA3", area: "#B0354F", light: "#FFFFFF",
  },
  dark: {
    land: "#2A1C21", park: "#2B3A2C", airport: "#3A2A30", runway: "#5B454C", water: "#23465A",
    street: "#432F36", highway: "#6E464F", building: "#6B4750", tower: "#B4747F", area: "#F09AAB", light: "#FFE9DC",
  },
};

const ofKind = (kind) => ["==", ["get", "kind"], kind];
const byZoom = (far, near) => ["interpolate", ["exponential", 1.6], ["zoom"], 10, far, 15, near];

function road(kind, color, far, near) {
  return {
    id: kind,
    type: "line",
    source: "city",
    filter: ofKind(kind),
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": color, "line-width": byZoom(far, near) },
  };
}

function surface(kind, color) {
  return { id: kind, type: "fill", source: "city", filter: ofKind(kind), paint: { "fill-color": color } };
}

const ifSelected = (area, yes, no) => ["case", ["==", ["get", "id"], area ?? ""], yes, no];
const areaOpacity = (area) => ifSelected(area, 0.26, 0.12);
const areaOutline = (area) => ifSelected(area, 3, 1.5);
const lineData = (path) => ({
  type: "Feature",
  properties: {},
  geometry: { type: "LineString", coordinates: path ?? [] },
});

export function selectArea(map, area) {
  map.setPaintProperty("area", "fill-opacity", areaOpacity(area));
  map.setPaintProperty("area-outline", "line-width", areaOutline(area));
}

// Leave out the path to clear it.
export function showRoute(map, path) {
  map.getSource("route").setData(lineData(path));
}

// Draws the city in the site's own colors, from a GeoJSON file whose features each have a "kind".
export function mapStyle(city, mode) {
  const colors = palettes[mode];
  return {
    version: 8,
    light: { anchor: "viewport", color: colors.light, intensity: 0.35, position: [1.3, 210, 35] },
    sources: {
      city: { type: "geojson", data: city },
      route: { type: "geojson", data: lineData() },
    },
    layers: [
      { id: "land", type: "background", paint: { "background-color": colors.land } },
      surface("park", colors.park),
      surface("airport", colors.airport),
      road("runway", colors.runway, 1.5, 14),
      surface("water", colors.water),
      road("street", colors.street, 0.3, 7),
      road("main", colors.street, 1, 11),
      road("highway", colors.highway, 1.8, 15),
      {
        ...surface("area", colors.area),
        paint: { "fill-color": colors.area, "fill-opacity": areaOpacity() },
      },
      {
        id: "area-outline",
        type: "line",
        source: "city",
        filter: ofKind("area"),
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": colors.area, "line-width": areaOutline(), "line-dasharray": [0.5, 2] },
      },
      {
        id: "route",
        type: "line",
        source: "route",
        layout: { "line-cap": "round" },
        paint: { "line-color": colors.area, "line-width": 2.5, "line-dasharray": [2, 2] },
      },
      {
        id: "building",
        type: "fill-extrusion",
        source: "city",
        filter: ofKind("building"),
        paint: {
          "fill-extrusion-color": ["interpolate", ["linear"], ["get", "height"], 20, colors.building, 200, colors.tower],
          // Taller than life, so the skyline stands out from far away.
          "fill-extrusion-height": ["*", ["get", "height"], 1.8],
          "fill-extrusion-opacity": 0.92,
        },
      },
    ],
  };
}
