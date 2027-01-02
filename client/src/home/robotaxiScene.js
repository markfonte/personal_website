import {
  AdditiveBlending,
  CapsuleGeometry,
  CircleGeometry,
  Color,
  DirectionalLight,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { curb, duckSpots, places, RATING_SECONDS, spotsAhead, starsFor } from "./robotaxiGame.js";
import {
  carShapes,
  carWindows,
  cityShapes,
  doorShapes,
  doorWindow,
  duckShapes,
  EDGE,
  HINGE,
  lampSpots,
  QUARTER,
  shotAt,
  SIDEWALK,
  spotOf,
} from "./robotaxiModels.js";

// Riders wait for the doors to open before they hop.
const HOP = { start: 0.15, end: 0.65 };
const SHOT_SECONDS = 2.4;
const SEAT = 0.13;
const PERSON = 1.2;
const IN_CAR = 0.56;
// Just above the grass and the paths.
const GROUND = SIDEWALK + 0.06;
// The road to the next stop, like in a Tesla. Its colors start over after `length`, and run ahead of the car.
const RAINBOW = { pieces: 200, width: 0.75, length: 6, speed: 1.5, fade: 1.2 };
// Half of the room the city needs at any angle. It gets taller when the camera looks from higher up. `middle` is the
// height it looks at.
const LOW = { tilt: 0.7, height: 7.6, middle: -0.2 };
const HIGH = { tilt: 1.05, height: 8.8, middle: -1.4 };
const CITY_WIDTH = 9.9;
// Cuts off the corners of the lawn, but never the car or a rider.
const GAME_WIDTH = 8.9;
const ARRIVAL_SECONDS = 1.4;

const shirts = ["#e4572e", "#2a9d8f", "#7b5ea7", "#3a7bd5", "#f28fb1", "#f4f1ea"];
const skins = ["#f6d3b8", "#e0ac86", "#b57a50", "#7c4f33"];
const hairs = ["#2b2118", "#5a3a22", "#b5803a", "#8f9499"];

const day = { sky: new Color("#ffffff"), skyPower: 1.9, sun: new Color("#fff1d6"), sunPower: 2.5 };
const night = { sky: new Color("#b4c1f0"), skyPower: 1.4, sun: new Color("#d3dbff"), sunPower: 1.2 };

export const makeCamera = () => new PerspectiveCamera(18, 1, 10, 200);

// Fills the camera's frame with the city, seen from an angle. In a tall frame it looks from higher up, and in an even
// taller one it also comes closer.
export function aimCamera(camera, angle, zoomOut = 1) {
  const { clamp, degToRad, inverseLerp, lerp } = MathUtils;
  const part = clamp(inverseLerp(LOW.height, HIGH.height, CITY_WIDTH / camera.aspect), 0, 1);
  const [tilt, height, middle] = ["tilt", "height", "middle"].map((key) => lerp(LOW[key], HIGH[key], part));
  const distance = Math.max(height, GAME_WIDTH / camera.aspect) / Math.tan(degToRad(camera.fov / 2));
  camera.position
    .set(Math.sin(angle) * Math.cos(tilt), Math.sin(tilt), Math.cos(angle) * Math.cos(tilt))
    .multiplyScalar(distance * zoomOut);
  camera.position.y += middle;
  camera.lookAt(0, middle, 0);
}

// All of its colors are about as bright, and it starts over at every whole number.
const rainbowColor = (part) => [0, 1, 2].map((i) => 0.55 + 0.45 * Math.cos((part - i / 3) * 4 * QUARTER));

// A flat spot of light or shadow on the ground, strongest in the middle.
function glow(radius, color, options) {
  const geometry = new CircleGeometry(radius, 32).rotateX(-QUARTER);
  const { r, g, b } = new Color(color);
  const { count } = geometry.getAttribute("position");
  const colors = Array.from({ length: count }, (_, i) => [r, g, b, i === 0 ? 1 : 0]).flat();
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 4));
  return new Mesh(
    geometry,
    new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, ...options }),
  );
}

function makePerson() {
  const figure = new Group();
  const [shirt, skin, hair] = [0, 1, 2].map(() => new MeshStandardMaterial({ roughness: 0.9 }));
  const add = (geometry, material, parent = figure) => {
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = true;
    parent.add(mesh);
  };
  add(new CapsuleGeometry(0.17, 0.36, 6, 16).translate(0, 0.35, 0), shirt);
  add(new SphereGeometry(0.18, 20, 14).translate(0, 0.86, 0), skin);
  add(new SphereGeometry(0.195, 20, 10, 0, 4 * QUARTER, 0, 1.25).rotateX(-0.35).translate(0, 0.87, -0.01), hair);
  const arms = [-1, 1].map((side) => {
    const arm = new Group();
    arm.position.set(side * 0.17, 0.56, 0);
    add(new CapsuleGeometry(0.05, 0.26, 4, 10).translate(0, -0.16, 0), skin, arm);
    figure.add(arm);
    return arm;
  });
  return { figure, arms, shirt, skin, hair };
}

// Draws the city inside an element. With `calm`, only the car and its riders move.
export function buildCity(parent, calm) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  const canvas = renderer.domElement;
  Object.assign(canvas.style, { display: "block", width: "100%", height: "100%" });
  parent.append(canvas);
  renderer.shadowMap.enabled = true;
  renderer.localClippingEnabled = true;
  const scene = new Scene();
  const camera = makeCamera();

  const sky = new HemisphereLight("#ffffff", "#c5cdb8");
  const sun = new DirectionalLight();
  sun.position.set(-7, 15, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow, { bias: -0.0005, normalBias: 0.03, radius: 3 });
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 });
  scene.add(sky, sun);

  const painted = new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  const shiny = new MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.25 });
  const lamps = new MeshStandardMaterial({ vertexColors: true, roughness: 0.5, emissive: "#ffb648" });
  const glass = new MeshStandardMaterial({
    color: "#0b0f13",
    transparent: true,
    opacity: 0.55,
    roughness: 0.05,
    depthWrite: false,
  });
  const join = (shapes, material) => {
    const mesh = new Mesh(mergeGeometries(shapes), material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };
  const build = (shapes, material) => [
    join(shapes.filter((shape) => !shape.userData.lightsUp), material),
    join(shapes.filter((shape) => shape.userData.lightsUp), lamps),
  ];
  scene.add(...build(cityShapes(), painted));

  const shadow = glow(9, "#000000", { opacity: 0.35 });
  shadow.position.y = -1.4;
  scene.add(shadow);

  // The headlights don't shine past the edge of the city.
  const edges = [0, 1, 2, 3].map((side) => new Plane(new Vector3(1, 0, 0).applyAxisAngle(camera.up, side * QUARTER), EDGE));
  const beam = glow(1, "#ffe2a0", { blending: AdditiveBlending, clippingPlanes: edges });
  const pools = lampSpots.map(({ x, z }) => {
    const pool = glow(1.5, "#ffc873", { blending: AdditiveBlending });
    pool.position.set(x, GROUND, z);
    return pool;
  });
  scene.add(...pools);

  const car = new Group();
  beam.scale.set(1.8, 1, 0.85);
  beam.position.set(2.3, 0.04, 0);
  const doors = [-1, 1].map((side) => {
    const door = new Group().add(join(doorShapes(), shiny), new Mesh(doorWindow(), glass));
    door.position.set(HINGE.x, HINGE.y, side * HINGE.z);
    door.scale.z = side;
    return door;
  });
  car.add(...build(carShapes(), shiny), new Mesh(carWindows(), glass), ...doors, beam);
  scene.add(car);

  const rainbow = new Mesh(
    new PlaneGeometry(1, 1, RAINBOW.pieces),
    new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }),
  );
  const corners = rainbow.geometry.getAttribute("position");
  const colors = new Float32BufferAttribute(new Float32Array(corners.count * 4), 4);
  rainbow.geometry.setAttribute("color", colors);
  // Just above the street.
  rainbow.position.y = 0.03;
  // Drawn first, so light always falls on it.
  rainbow.renderOrder = -1;
  // Three.js doesn't notice when its corners move into view.
  rainbow.frustumCulled = false;
  scene.add(rainbow);

  const ball = new Mesh(
    new SphereGeometry(0.11, 16, 12),
    new MeshStandardMaterial({ color: "#ef7d32", roughness: 0.9 }),
  );
  ball.castShadow = true;
  const court = new Group();
  court.applyMatrix4(spotOf(places.find(({ id }) => id === "court")));
  court.add(ball);
  scene.add(court);

  const people = [makePerson(), makePerson(), makePerson()];
  scene.add(...people.map(({ figure }) => figure));

  // A duck and her ducklings.
  const family = ["#fbf7ee", "#ffd23f", "#ffd23f", "#ffd23f"].map((color) => join(duckShapes(color), painted));
  scene.add(...family);

  const { smoothstep, lerp, damp } = MathUtils;
  const size = {};
  const spot = new Vector3();
  const tint = new Color();
  let time = 0;
  let arrival = calm ? 1 : 0;
  let open = 0;
  let dark;

  function drawRider({ figure, arms, shirt, skin, hair }, rider, game, spin) {
    const { state, seconds, lane, place, look, stars } = rider;
    const hop = smoothstep(seconds, HOP.start, HOP.end);
    const inCar = { boarding: hop, riding: 1, arrived: 1 - hop }[state] ?? 0;
    const walksOff = state === "left";
    const ground = walksOff ? curb(lane, seconds * 0.5) : curb(state === "arrived" ? place.lane : lane);
    // Jumps when the car is coming, and when it takes too long.
    const jumps = state === "called" || (state === "waiting" && starsFor(rider) < 5);
    const jump = jumps ? Math.abs(Math.sin(time * 9)) * 0.18 : Math.sin(inCar * Math.PI) * 0.1;
    figure.position.set(
      lerp(ground.x, game.car.x, inCar),
      lerp(SIDEWALK, SEAT, inCar) + jump,
      lerp(ground.z, game.car.z, inCar),
    );
    const shrunk = 1 - smoothstep(seconds, RATING_SECONDS - 0.3, RATING_SECONDS);
    const grown = { waiting: smoothstep(seconds, 0, 0.35), arrived: shrunk, left: shrunk }[state] ?? 1;
    figure.scale.setScalar(Math.max(grown, 0.001) * PERSON * lerp(1, IN_CAR, inCar));
    figure.rotation.y = walksOff ? (1 - lane.heading) * QUARTER : spin;
    arms[0].rotation.z = jumps || (state === "arrived" && stars === 5) ? -2.6 : -0.25;
    arms[1].rotation.z = state === "riding" || walksOff ? 0.25 : 2.5 + Math.sin(time * 10) * 0.35;
    if (figure.userData.look !== look) {
      figure.userData.look = look;
      shirt.color.set(shirts[Math.floor(look * shirts.length)]);
      skin.color.set(skins[Math.floor(look * 97) % skins.length]);
      hair.color.set(hairs[Math.floor(look * 389) % hairs.length]);
    }
  }

  function drawDucks(ducks) {
    family.forEach((duck, i) => {
      duck.visible = Boolean(ducks);
      if (ducks) {
        const { x, z, done } = duckSpots(ducks)[i];
        const toCurb = Math.min(done, 1 - done);
        const step = Math.sin(ducks.walked * 14 + i);
        duck.position.set(x, SIDEWALK * (1 - smoothstep(toCurb, 0.06, 0.12)) + Math.abs(step) * 0.04, z);
        duck.rotation.set(step * 0.15, -(ducks.lane.heading + 1) * QUARTER, 0, "YXZ");
        duck.scale.setScalar(Math.max(smoothstep(toCurb, 0, 0.06), 0.001) * (i ? 0.62 : 1));
      }
    });
  }

  // Shows the way to the next rider, or to where the one in the car is going.
  function drawRainbow(game) {
    rainbow.visible = Boolean(game.rider && game.car.road.length);
    if (!rainbow.visible) {
      return;
    }
    spotsAhead(game.car, RAINBOW.pieces + 1).forEach(({ x, z, angle, toGo }, i, spots) => {
      const [sideX, sideZ] = [-Math.sin(angle), Math.cos(angle)].map((side) => (side * RAINBOW.width) / 2);
      const part = -(toGo + time * RAINBOW.speed) / RAINBOW.length;
      const { r, g, b } = tint.setRGB(...rainbowColor(part), SRGBColorSpace);
      [-1, 1].forEach((side, row) => {
        const corner = i + row * spots.length;
        corners.setXYZ(corner, x + side * sideX, 0, z + side * sideZ);
        colors.setXYZW(corner, r, g, b, smoothstep(toGo, 0, RAINBOW.fade));
      });
    });
    corners.needsUpdate = true;
    colors.needsUpdate = true;
  }

  // Only changes the canvas right before drawing, so it never flashes empty.
  function fit() {
    const { clientWidth: width, clientHeight: height } = canvas;
    const sharpness = Math.min(window.devicePixelRatio, 2);
    if (width !== size.width || height !== size.height || sharpness !== size.sharpness) {
      Object.assign(size, { width, height, sharpness });
      renderer.setPixelRatio(sharpness);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
  }

  function setDaylight(isDark, seconds) {
    dark = calm ? Number(isDark) : damp(dark ?? Number(isDark), Number(isDark), 5, seconds);
    sky.color.lerpColors(day.sky, night.sky, dark);
    sky.intensity = lerp(day.skyPower, night.skyPower, dark);
    sun.color.lerpColors(day.sun, night.sun, dark);
    sun.intensity = lerp(day.sunPower, night.sunPower, dark);
    lamps.emissiveIntensity = dark;
    beam.material.opacity = dark * 0.9;
    for (const pool of pools) {
      pool.material.opacity = dark * 0.4;
    }
  }

  // The city turns into view the first time, then sways a little.
  function placeCamera(spin) {
    const left = (1 - arrival) ** 3;
    const angle = spin - left * 1.2 + Math.sin(time * 0.4) * 0.06;
    aimCamera(camera, angle, 1 + left * 0.6);
    return angle;
  }

  const onScreen = ({ x, y, z }, above) => {
    spot.set(x, y + above, z).project(camera);
    return { x: ((spot.x + 1) / 2) * size.width, y: ((1 - spot.y) / 2) * size.height };
  };

  return {
    draw(game, { spin, isDark, seen }, seconds) {
      if (!calm) {
        time += seconds;
        arrival = seen ? Math.min(arrival + seconds / ARRIVAL_SECONDS, 1) : 0;
      }
      fit();
      setDaylight(isDark, seconds);
      const angle = placeCamera(spin);

      car.position.set(game.car.x, 0, game.car.z);
      car.rotation.y = -game.car.angle;
      open = damp(open, ["boarding", "arrived"].includes(game.rider?.state) ? 1 : 0, 14, seconds);
      for (const door of doors) {
        // Up and out, like wings.
        door.rotation.set(door.scale.z * open * 0.45, 0, open * -1.15);
      }
      game.riders.forEach((rider, i) => drawRider(people[i], rider, game, angle));
      drawDucks(game.ducks);
      drawRainbow(game);

      const shot = shotAt((time / SHOT_SECONDS) % 1);
      ball.position.set(0, shot.y, shot.z);
      renderer.render(scene, camera);
    },

    // Spots on the canvas: just above a rider or the first duck, and in the middle of the car.
    riderSpot: (i) => onScreen(people[i].figure.position, 1.12 * PERSON),
    duckSpot: () => onScreen(family[0].position, 0.8),
    carSpot: () => onScreen(car.position, 0.5),

    remove() {
      scene.traverse(({ geometry, material }) => {
        geometry?.dispose();
        material?.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
