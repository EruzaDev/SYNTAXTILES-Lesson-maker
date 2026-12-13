// SYNTAXTILES Adventure Maps — 6 Hand-Traced Vertical Scrolling Paths
// Each road polyline runs from bottom (Start / Village) to top (Final Level / Summit)
// Coordinates are normalized [x, y] in [0..1] relative to the map image dimensions.

export const ADVENTURE_MAPS = [
  {
    id: 'emerald-meadows',
    name: 'Emerald Meadows',
    subtitle: 'Village Cottages to Summit Castle',
    badge: 'Classic APK Map',
    image: 'assets/maps/map1_emerald_meadows.jpg',
    aspect: 8.0,
    accent: '#006030',
    accentLight: '#ABFFBF',
    trailColor: '#FFE88A',
    // Exact 30 waypoints + road centerpoints from SYNTAXTILES AdventureMap.gd
    road: [
      [0.53, 0.968], [0.55, 0.958], [0.54, 0.946], [0.46, 0.936], [0.42, 0.926],
      [0.39, 0.914], [0.44, 0.905], [0.55, 0.900], [0.62, 0.894], [0.61, 0.888],
      [0.49, 0.882], [0.37, 0.872], [0.39, 0.862], [0.48, 0.854], [0.56, 0.842],
      [0.64, 0.832], [0.65, 0.818], [0.60, 0.808], [0.52, 0.798], [0.43, 0.788],
      [0.38, 0.778], [0.40, 0.768], [0.49, 0.758], [0.60, 0.742], [0.65, 0.728],
      [0.62, 0.714], [0.51, 0.703], [0.42, 0.688], [0.39, 0.674], [0.43, 0.658],
      [0.55, 0.649], [0.66, 0.638], [0.76, 0.630], [0.81, 0.622], [0.79, 0.614],
      [0.68, 0.602], [0.56, 0.597], [0.44, 0.594], [0.33, 0.591], [0.26, 0.582],
      [0.27, 0.572], [0.36, 0.558], [0.45, 0.548], [0.56, 0.538], [0.62, 0.529],
      [0.61, 0.520], [0.51, 0.506], [0.39, 0.496], [0.32, 0.484], [0.36, 0.468],
      [0.44, 0.461], [0.52, 0.456], [0.61, 0.446], [0.67, 0.436], [0.65, 0.428],
      [0.52, 0.418], [0.40, 0.411], [0.32, 0.402], [0.26, 0.391], [0.31, 0.382],
      [0.40, 0.376], [0.56, 0.367], [0.67, 0.358], [0.68, 0.348], [0.67, 0.334],
      [0.62, 0.322], [0.63, 0.314], [0.60, 0.305], [0.49, 0.292], [0.35, 0.282],
      [0.29, 0.264], [0.30, 0.248], [0.44, 0.237], [0.62, 0.227], [0.70, 0.214],
      [0.74, 0.203], [0.67, 0.194], [0.60, 0.186], [0.44, 0.178], [0.24, 0.172],
      [0.15, 0.163], [0.27, 0.154], [0.39, 0.145], [0.34, 0.132]
    ]
  },
  {
    id: 'enchanted-forest',
    name: 'Enchanted Forest',
    subtitle: 'Mushroom Hamlet to Crystal Treehouse',
    badge: 'Mystic Woods',
    image: 'assets/maps/map2_enchanted_forest.webp',
    aspect: 6.0,
    accent: '#15803D',
    accentLight: '#BBF7D0',
    trailColor: '#A7F3D0',
    road: [
      [0.45, 0.975], [0.44, 0.955], [0.54, 0.945], [0.44, 0.928], [0.40, 0.912],
      [0.50, 0.896], [0.60, 0.886], [0.42, 0.870], [0.37, 0.855], [0.50, 0.844],
      [0.63, 0.830], [0.63, 0.812], [0.55, 0.798], [0.40, 0.784], [0.40, 0.768],
      [0.54, 0.752], [0.64, 0.736], [0.58, 0.718], [0.42, 0.700], [0.40, 0.682],
      [0.45, 0.664], [0.59, 0.648], [0.76, 0.634], [0.78, 0.618], [0.62, 0.605],
      [0.37, 0.598], [0.27, 0.586], [0.30, 0.570], [0.39, 0.558], [0.56, 0.545],
      [0.62, 0.530], [0.54, 0.514], [0.36, 0.502], [0.33, 0.486], [0.48, 0.470],
      [0.63, 0.454], [0.64, 0.440], [0.50, 0.426], [0.31, 0.414], [0.27, 0.398],
      [0.39, 0.386], [0.56, 0.374], [0.67, 0.360], [0.68, 0.344], [0.60, 0.328],
      [0.68, 0.310], [0.76, 0.292], [0.72, 0.274], [0.50, 0.272], [0.30, 0.275],
      [0.27, 0.256], [0.42, 0.240], [0.64, 0.228], [0.74, 0.212], [0.68, 0.194],
      [0.58, 0.184], [0.33, 0.180], [0.18, 0.168], [0.30, 0.155], [0.40, 0.140],
      [0.27, 0.125], [0.38, 0.112]
    ]
  },
  {
    id: 'tropical-ruins',
    name: 'Tropical Ruins',
    subtitle: 'Pirate Cove to Golden Sun Temple',
    badge: 'Island Quest',
    image: 'assets/maps/map3_tropical_ruins.webp',
    aspect: 6.0,
    accent: '#0F766E',
    accentLight: '#99F6E4',
    trailColor: '#FDE68A',
    road: [
      [0.38, 0.942], [0.52, 0.922], [0.62, 0.902], [0.56, 0.876], [0.54, 0.850],
      [0.62, 0.824], [0.52, 0.802], [0.42, 0.782], [0.36, 0.762], [0.48, 0.746],
      [0.66, 0.730], [0.67, 0.714], [0.45, 0.700], [0.30, 0.684], [0.34, 0.668],
      [0.49, 0.654], [0.68, 0.640], [0.78, 0.624], [0.72, 0.608], [0.46, 0.600],
      [0.28, 0.588], [0.32, 0.568], [0.46, 0.552], [0.60, 0.538], [0.60, 0.522],
      [0.44, 0.506], [0.32, 0.492], [0.35, 0.474], [0.52, 0.460], [0.64, 0.444],
      [0.58, 0.426], [0.34, 0.412], [0.27, 0.396], [0.42, 0.382], [0.62, 0.368],
      [0.68, 0.350], [0.60, 0.334], [0.56, 0.316], [0.72, 0.296], [0.74, 0.276],
      [0.56, 0.272], [0.66, 0.246], [0.50, 0.236], [0.68, 0.220], [0.74, 0.204],
      [0.60, 0.186], [0.34, 0.180], [0.18, 0.168], [0.30, 0.154], [0.38, 0.138],
      [0.25, 0.122], [0.37, 0.106]
    ]
  },
  {
    id: 'frostpeak-kingdom',
    name: 'Frostpeak Kingdom',
    subtitle: 'Snowy Village to Aurora Ice Castle',
    badge: 'Winter Realm',
    image: 'assets/maps/map4_frostpeak_kingdom.webp',
    aspect: 6.0,
    accent: '#1D4ED8',
    accentLight: '#BFDBFE',
    trailColor: '#BAE6FD',
    road: [
      [0.46, 0.976], [0.54, 0.954], [0.51, 0.938], [0.42, 0.920], [0.44, 0.902],
      [0.56, 0.888], [0.48, 0.872], [0.38, 0.858], [0.46, 0.842], [0.61, 0.828],
      [0.62, 0.810], [0.53, 0.798], [0.41, 0.784], [0.40, 0.766], [0.52, 0.750],
      [0.63, 0.732], [0.60, 0.712], [0.43, 0.692], [0.38, 0.672], [0.44, 0.654],
      [0.62, 0.636], [0.78, 0.618], [0.72, 0.600], [0.46, 0.594], [0.27, 0.580],
      [0.32, 0.562], [0.46, 0.548], [0.60, 0.534], [0.60, 0.518], [0.44, 0.502],
      [0.32, 0.486], [0.38, 0.468], [0.55, 0.454], [0.64, 0.438], [0.56, 0.422],
      [0.34, 0.408], [0.26, 0.392], [0.40, 0.376], [0.60, 0.362], [0.68, 0.346],
      [0.62, 0.328], [0.58, 0.310], [0.42, 0.294], [0.27, 0.276], [0.27, 0.256],
      [0.42, 0.240], [0.64, 0.226], [0.74, 0.208], [0.64, 0.192], [0.42, 0.184],
      [0.20, 0.172], [0.30, 0.156], [0.36, 0.140], [0.25, 0.124], [0.35, 0.110]
    ]
  },
  {
    id: 'golden-oasis',
    name: 'Golden Oasis',
    subtitle: 'Desert Bazaar to Sunlit Palace',
    badge: 'Dune Voyage',
    image: 'assets/maps/map5_golden_oasis.webp',
    aspect: 6.0,
    accent: '#B45309',
    accentLight: '#FDE68A',
    trailColor: '#FEF08A',
    road: [
      [0.46, 0.976], [0.46, 0.952], [0.62, 0.934], [0.76, 0.916], [0.68, 0.896],
      [0.54, 0.880], [0.54, 0.860], [0.64, 0.840], [0.66, 0.822], [0.50, 0.806],
      [0.38, 0.788], [0.48, 0.768], [0.64, 0.746], [0.64, 0.724], [0.52, 0.706],
      [0.37, 0.688], [0.42, 0.668], [0.60, 0.650], [0.76, 0.630], [0.74, 0.612],
      [0.52, 0.600], [0.28, 0.588], [0.26, 0.570], [0.42, 0.556], [0.58, 0.544],
      [0.64, 0.526], [0.52, 0.506], [0.40, 0.486], [0.54, 0.466], [0.65, 0.446],
      [0.56, 0.428], [0.34, 0.412], [0.26, 0.396], [0.40, 0.380], [0.62, 0.366],
      [0.80, 0.350], [0.80, 0.330], [0.64, 0.314], [0.44, 0.300], [0.24, 0.286],
      [0.24, 0.268], [0.42, 0.252], [0.64, 0.236], [0.76, 0.218], [0.66, 0.198],
      [0.44, 0.188], [0.20, 0.176], [0.26, 0.158], [0.36, 0.142], [0.24, 0.126],
      [0.36, 0.110]
    ]
  },
  {
    id: 'sugarshire',
    name: 'Sugarshire',
    subtitle: 'Gingerbread Village to Candy Castle',
    badge: 'Sweet Path',
    image: 'assets/maps/map6_sugarshire.webp',
    aspect: 6.0,
    accent: '#DB2777',
    accentLight: '#FBCFE8',
    trailColor: '#FDE68A',
    road: [
      [0.44, 0.978], [0.58, 0.962], [0.70, 0.946], [0.66, 0.928], [0.48, 0.912],
      [0.32, 0.896], [0.42, 0.878], [0.58, 0.860], [0.72, 0.842], [0.60, 0.824],
      [0.38, 0.806], [0.32, 0.788], [0.42, 0.770], [0.56, 0.752], [0.52, 0.730],
      [0.34, 0.710], [0.26, 0.690], [0.38, 0.670], [0.60, 0.652], [0.72, 0.632],
      [0.58, 0.614], [0.34, 0.600], [0.28, 0.582], [0.44, 0.564], [0.66, 0.546],
      [0.72, 0.528], [0.56, 0.512], [0.30, 0.498], [0.32, 0.480], [0.52, 0.464],
      [0.64, 0.446], [0.54, 0.426], [0.34, 0.410], [0.28, 0.392], [0.48, 0.374],
      [0.68, 0.356], [0.76, 0.338], [0.68, 0.318], [0.48, 0.304], [0.26, 0.288],
      [0.28, 0.268], [0.48, 0.252], [0.68, 0.236], [0.74, 0.216], [0.60, 0.198],
      [0.36, 0.188], [0.22, 0.172], [0.32, 0.156], [0.40, 0.140]
    ]
  }
];

export function getMapById(id) {
  return ADVENTURE_MAPS.find((m) => m.id === id) || ADVENTURE_MAPS[0];
}

// Compute cumulative arc length along normalized polyline (scaled by aspect ratio so visual distance is uniform)
function polylineDistances(road, aspect) {
  const dists = [0];
  let total = 0;
  for (let i = 1; i < road.length; i++) {
    const dx = road[i][0] - road[i - 1][0];
    const dy = (road[i][1] - road[i - 1][1]) * aspect;
    total += Math.hypot(dx, dy);
    dists.push(total);
  }
  return { dists, total };
}

function sampleAtDist(road, dists, target) {
  if (target <= 0) return { x: road[0][0], y: road[0][1] };
  const last = road.length - 1;
  if (target >= dists[last]) return { x: road[last][0], y: road[last][1] };
  for (let i = 0; i < last; i++) {
    if (dists[i + 1] >= target) {
      const seg = dists[i + 1] - dists[i];
      const t = seg > 0 ? (target - dists[i]) / seg : 0;
      return {
        x: road[i][0] + (road[i + 1][0] - road[i][0]) * t,
        y: road[i][1] + (road[i + 1][1] - road[i][1]) * t
      };
    }
  }
  return { x: road[last][0], y: road[last][1] };
}

/**
 * Returns `count` level node coordinates [ { x, y, t } ] evenly spaced along the map's winding road
 * from Start (bottom) to Summit (top), plus intermediate road points for drawing the cobblestone trail.
 */
export function computeMapPath(mapId, count) {
  const map = getMapById(mapId);
  const n = Math.max(1, Math.min(30, Number(count) || 5));
  const { dists, total } = polylineDistances(map.road, map.aspect);

  const nodes = [];
  if (n === 1) {
    const p = sampleAtDist(map.road, dists, total * 0.5);
    nodes.push({ x: p.x, y: p.y, dist: total * 0.5 });
  } else {
    for (let i = 0; i < n; i++) {
      const target = (i / (n - 1)) * total;
      const p = sampleAtDist(map.road, dists, target);
      nodes.push({ x: p.x, y: p.y, dist: target });
    }
  }

  // Build dense trail dots along the road between level 1 and level N (just like AdventureMap.gd)
  const trailDots = [];
  const stepDist = 0.085; // visually consistent dot spacing
  for (let d = stepDist; d < total - stepDist * 0.5; d += stepDist) {
    const p = sampleAtDist(map.road, dists, d);
    // Find which segment index this dot belongs to
    const ratio = total > 0 ? d / total : 0;
    const segIndex = Math.min(n - 2, Math.floor(ratio * (n - 1)));
    trailDots.push({ x: p.x, y: p.y, segIndex });
  }

  // Build directional chevrons at the midpoint between each consecutive level pair
  const chevrons = [];
  for (let i = 0; i < n - 1; i++) {
    const mid = (nodes[i].dist + nodes[i + 1].dist) * 0.5;
    const p1 = sampleAtDist(map.road, dists, Math.max(0, mid - 0.02));
    const p2 = sampleAtDist(map.road, dists, Math.min(total, mid + 0.02));
    const angle = Math.atan2((p2.y - p1.y) * map.aspect, p2.x - p1.x);
    chevrons.push({ x: (p1.x + p2.x) * 0.5, y: (p1.y + p2.y) * 0.5, angle, segIndex: i });
  }

  return { map, nodes, trailDots, chevrons };
}
