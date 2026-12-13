import { geoEquirectangular, geoGraticule10, geoPath } from 'd3-geo';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { feature } from 'topojson-client';
import countries110m from 'world-atlas/countries-110m.json';

type ModelMode = 'globe' | 'interior' | 'atmosphere' | 'volcano';

interface GlobePin {
  id: string;
  nameHi: string;
  lat: number;
  lon: number;
  summaryHi: string;
}

const GLOBE_PINS: GlobePin[] = [
  {
    id: 'pin-india',
    nameHi: 'भारत एवं हिमालय (28° N, 79° E)',
    lat: 28,
    lon: 79,
    summaryHi: 'भारतीय और यूरेशियाई प्लेट के अभिसरण से निर्मित हिमालय व कर्क रेखा (23.5° N) का संगम।',
  },
  {
    id: 'pin-mariana',
    nameHi: 'मेरियाना गर्त (11.4° N, 142.2° E)',
    lat: 11.4,
    lon: 142.2,
    summaryHi: 'पृथ्वी के महासागरों का सबसे गहरा सबडक्शन गर्त (~11,022 मीटर)।',
  },
  {
    id: 'pin-sahara',
    nameHi: 'सहारा मरुस्थल (23° N, 12° E)',
    lat: 23,
    lon: 12,
    summaryHi: 'उपोष्ण उच्च दाब पेटी में स्थित विश्व का सबसे बड़ा उष्ण मरुस्थल।',
  },
  {
    id: 'pin-amazon',
    nameHi: 'अमेज़न बेसिन (3° S, 60° W)',
    lat: -3,
    lon: -60,
    summaryHi: 'विषुवत रेखा पर स्थित विश्व का सबसे विशाल वर्षावन व नदी बेसिन।',
  },
  {
    id: 'pin-suez',
    nameHi: 'स्वेज नहर (30.6° N, 32.3° E)',
    lat: 30.6,
    lon: 32.3,
    summaryHi: 'भूमध्य सागर को लाल सागर से जोड़ने वाला प्रमुख अंतर-महाद्वीपीय जलमार्ग।',
  },
];

const INTERIOR_LAYERS = [
  {
    nameHi: 'भूपर्पटी (Crust)',
    depthHi: '0 – 35 किमी',
    densityHi: '2.7 – 3.0 g/cm³',
    factHi: 'मुख्यतः SiAl (सिलिका व एल्युमीनियम) से निर्मित सबसे बाहरी ठोस परत; मोहो असातत्य द्वारा मेंटल से पृथक।',
  },
  {
    nameHi: 'मेंटल (Mantle)',
    depthHi: '35 – 2,900 किमी',
    densityHi: '3.3 – 5.5 g/cm³',
    factHi: 'ऊपरी मेंटल में दुर्बलतामंडल (Asthenosphere) स्थित है जहाँ संवहनीय धाराएँ टेक्टोनिक प्लेटों को चलाती हैं।',
  },
  {
    nameHi: 'बाह्य क्रोड (Outer Core)',
    depthHi: '2,900 – 5,150 किमी',
    densityHi: '9.9 – 12.2 g/cm³',
    factHi: 'तरल निकिल और लोहे (NiFe) की परत, जिसमें संवहन से पृथ्वी का चुंबकीय क्षेत्र उत्पन्न होता है; S-तरंगें यहाँ प्रवेश नहीं करतीं।',
  },
  {
    nameHi: 'आंतरिक क्रोड (Inner Core)',
    depthHi: '5,150 – 6,371 किमी',
    densityHi: '12.8 – 13.1 g/cm³',
    factHi: 'अत्यधिक दाब (~360 GPa) के कारण ~5,500°C तापमान पर भी ठोस लोहे-निकिल का गोला।',
  },
];

const ATMOSPHERE_LAYERS = [
  {
    nameHi: 'क्षोभमंडल (Troposphere)',
    altHi: '0 – 14 किमी',
    factHi: 'बादल, वर्षा, आँधी और समस्त मौसमी घटनाएँ यहीं होती हैं; ऊँचाई के साथ तापमान घटता है (6.5°C/किमी)।',
  },
  {
    nameHi: 'समतापमंडल (Stratosphere)',
    altHi: '14 – 50 किमी',
    factHi: 'ओज़ोन परत (O₃) पराबैंगनी किरणों को रोकती है; शांत मौसम के कारण जेट विमान यहीं उड़ते हैं।',
  },
  {
    nameHi: 'मध्यमंडल (Mesosphere)',
    altHi: '50 – 80 किमी',
    factHi: 'सबसे ठंडी परत (-100°C तक); अंतरिक्ष से आने वाले उल्कापिंड घर्षण से यहीं जलते हैं।',
  },
  {
    nameHi: 'आयनमंडल / तापमंडल',
    altHi: '80 – 400 किमी',
    factHi: 'आयनित कण रेडियो तरंगों को पृथ्वी पर परावर्तित करते हैं और ध्रुवीय ज्योति (Aurora) यहीं दिखती है।',
  },
  {
    nameHi: 'बहिर्मंडल (Exosphere)',
    altHi: '400+ किमी',
    factHi: 'सबसे बाहरी विरल परत जहाँ हल्की गैसें (हाइड्रोजन व हीलियम) अंतरिक्ष में विलीन होती हैं और उपग्रह परिक्रमा करते हैं।',
  },
];

const _vec3 = new THREE.Vector3();

function latLonToVec3(lat: number, lon: number, radius: number, out = new THREE.Vector3()) {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  out.set(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
  return out;
}

function buildEarthTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Ocean gradient
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#D8E7EC');
  grad.addColorStop(0.14, '#1B4B6B');
  grad.addColorStop(0.5, '#195E83');
  grad.addColorStop(0.86, '#1B4B6B');
  grad.addColorStop(1, '#DCEAF0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Real continents from Natural Earth 110m
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const topo = countries110m as any;
  const fc = feature(topo, topo.objects.countries) as unknown as GeoJSON.FeatureCollection;
  const proj = geoEquirectangular()
    .scale(canvas.width / (2 * Math.PI))
    .translate([canvas.width / 2, canvas.height / 2]);
  const pathGen = geoPath(proj, ctx);

  // Graticule
  ctx.beginPath();
  pathGen(geoGraticule10());
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // Landmasses
  ctx.beginPath();
  pathGen(fc);
  ctx.fillStyle = '#C9B897';
  ctx.fill();
  ctx.strokeStyle = '#6A5B43';
  ctx.lineWidth = 0.7;
  ctx.stroke();

  // Highlight Tropic of Cancer & Equator
  ctx.strokeStyle = 'rgba(214, 155, 92, 0.7)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  const yEq = canvas.height / 2;
  ctx.moveTo(0, yEq);
  ctx.lineTo(canvas.width, yEq);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function ThreeDEarthExplorer() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<ModelMode>('globe');
  const [explodeFactor, setExplodeFactor] = useState<number>(0.35);
  const [autoSpin, setAutoSpin] = useState<boolean>(true);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [selectedPin, setSelectedPin] = useState<GlobePin>(GLOBE_PINS[0]);
  const [webglError, setWebglError] = useState<string | null>(null);

  const modeRef = useRef<ModelMode>(mode);
  const explodeRef = useRef<number>(explodeFactor);
  const autoSpinRef = useRef<boolean>(autoSpin);
  const resetSignalRef = useRef<number>(0);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);
  useEffect(() => {
    explodeRef.current = explodeFactor;
  }, [explodeFactor]);
  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  const pinLookup = useMemo(() => GLOBE_PINS, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Software WebGL probe per threejs skill guidelines
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('इस ब्राउज़र में WebGL 3D संदर्भ उपलब्ध नहीं है।');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('3D ग्राफिक्स संदर्भ अस्थायी रूप से बाधित हुआ।');
    };
    const handleContextRestored = () => {
      setWebglError(null);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#13161A');
    scene.fog = new THREE.FogExp2('#13161A', 0.032);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100
    );
    camera.position.set(0, 1.5, 5.4);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.6;
    controls.maxDistance = 10;

    // 3-Point Studio Lighting (Warm Key + Cool Hemisphere Fill + Rim)
    const hemi = new THREE.HemisphereLight('#B8D4E8', '#2C241E', 0.75);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight('#FFF1DC', 2.0);
    keyLight.position.set(5, 4, 5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight('#6CA6CD', 0.7);
    rimLight.position.set(-5, -2, -4);
    scene.add(rimLight);

    // Subtle procedural starfield (InstancedMesh > 20 items)
    const starGeo = new THREE.SphereGeometry(0.025, 6, 6);
    const starMat = new THREE.MeshBasicMaterial({ color: '#EAE6DF' });
    const starCount = 180;
    const stars = new THREE.InstancedMesh(starGeo, starMat, starCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < starCount; i++) {
      const r = 16 + (i % 7) * 2.5;
      const theta = i * 2.39996;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / starCount);
      dummy.position.set(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta)
      );
      dummy.scale.setScalar(0.6 + (i % 4) * 0.25);
      dummy.updateMatrix();
      stars.setMatrixAt(i, dummy.matrix);
    }
    stars.instanceMatrix.needsUpdate = true;
    stars.computeBoundingSphere();
    scene.add(stars);

    const earthTexture = buildEarthTexture();
    earthTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

    // GROUP 1: ROTATABLE 3D EARTH GLOBE (composite multi-part Group)
    const globeGroup = new THREE.Group();
    const earthSphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.65, 48, 48),
      new THREE.MeshStandardMaterial({
        map: earthTexture,
        roughness: 0.68,
        metalness: 0.08,
      })
    );
    globeGroup.add(earthSphere);

    const cloudShell = new THREE.Mesh(
      new THREE.SphereGeometry(1.69, 36, 36),
      new THREE.MeshStandardMaterial({
        color: '#FFFFFF',
        transparent: true,
        opacity: 0.12,
        roughness: 0.9,
        depthWrite: false,
      })
    );
    globeGroup.add(cloudShell);

    const axisGeo = new THREE.CylinderGeometry(0.015, 0.015, 3.9, 12);
    const axisMat = new THREE.MeshStandardMaterial({ color: '#D69B5C', metalness: 0.7, roughness: 0.25 });
    const axisRod = new THREE.Mesh(axisGeo, axisMat);
    globeGroup.add(axisRod);

    const eqRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.92, 0.012, 12, 72),
      new THREE.MeshStandardMaterial({ color: '#CE8994', roughness: 0.35, metalness: 0.5 })
    );
    eqRing.rotation.x = Math.PI / 2;
    globeGroup.add(eqRing);

    const clickablePins: THREE.Mesh[] = [];
    GLOBE_PINS.forEach((pin) => {
      const marker = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 16, 16),
        new THREE.MeshStandardMaterial({
          color: '#E07A5F',
          emissive: '#8B4D57',
          emissiveIntensity: 0.6,
          roughness: 0.25,
        })
      );
      latLonToVec3(pin.lat, pin.lon, 1.69, _vec3);
      marker.position.copy(_vec3);
      marker.userData.pin = pin;
      marker.layers.enable(1);
      globeGroup.add(marker);
      clickablePins.push(marker);
    });

    globeGroup.rotation.z = THREE.MathUtils.degToRad(-23.5);
    scene.add(globeGroup);

    // GROUP 2: EARTH'S INTERNAL STRUCTURE (cutaway hemispheres + exploded offset)
    const interiorGroup = new THREE.Group();
    const innerCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 32, 32),
      new THREE.MeshStandardMaterial({
        color: '#FFF2B2',
        emissive: '#F59E0B',
        emissiveIntensity: 0.9,
        roughness: 0.2,
        metalness: 0.8,
      })
    );
    const outerCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 32, 32, 0, Math.PI * 1.45),
      new THREE.MeshStandardMaterial({
        color: '#EA580C',
        emissive: '#9A3412',
        emissiveIntensity: 0.35,
        roughness: 0.4,
        side: THREE.DoubleSide,
      })
    );
    const mantle = new THREE.Mesh(
      new THREE.SphereGeometry(1.38, 36, 36, 0, Math.PI * 1.4),
      new THREE.MeshStandardMaterial({
        color: '#B91C1C',
        roughness: 0.72,
        side: THREE.DoubleSide,
      })
    );
    const crust = new THREE.Mesh(
      new THREE.SphereGeometry(1.62, 40, 40, 0, Math.PI * 1.35),
      new THREE.MeshStandardMaterial({
        map: earthTexture,
        roughness: 0.65,
        side: THREE.DoubleSide,
      })
    );
    interiorGroup.add(innerCore, outerCore, mantle, crust);
    interiorGroup.visible = false;
    scene.add(interiorGroup);

    // GROUP 3: ATMOSPHERIC LAYERS (5 concentric shells around Earth)
    const atmoGroup = new THREE.Group();
    const atmoEarth = new THREE.Mesh(
      new THREE.SphereGeometry(1.05, 36, 36),
      new THREE.MeshStandardMaterial({ map: earthTexture, roughness: 0.7 })
    );
    atmoGroup.add(atmoEarth);

    const shellSpecs = [
      { r: 1.22, color: '#38BDF8', opacity: 0.26 },
      { r: 1.42, color: '#818CF8', opacity: 0.22 },
      { r: 1.62, color: '#60A5FA', opacity: 0.18 },
      { r: 1.84, color: '#A78BFA', opacity: 0.14 },
      { r: 2.08, color: '#CBD5E1', opacity: 0.1 },
    ];
    const atmoShells: THREE.Mesh[] = [];
    shellSpecs.forEach((sp, idx) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(sp.r, 32, 32, 0, Math.PI * 1.6),
        new THREE.MeshStandardMaterial({
          color: sp.color,
          transparent: true,
          opacity: sp.opacity,
          roughness: 0.3,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      m.renderOrder = idx + 1;
      atmoGroup.add(m);
      atmoShells.push(m);
    });
    atmoGroup.visible = false;
    scene.add(atmoGroup);

    // GROUP 4: VOLCANO & SUBDUCTION CROSS-SECTION (composite multi-part model)
    const volcanoGroup = new THREE.Group();
    const asthenoBase = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.7, 2.4),
      new THREE.MeshStandardMaterial({ color: '#991B1B', emissive: '#7F1D1D', emissiveIntensity: 0.35, roughness: 0.7 })
    );
    asthenoBase.position.y = -0.95;

    const continentalPlate = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.65, 2.4),
      new THREE.MeshStandardMaterial({ color: '#8C7A6B', roughness: 0.85 })
    );
    continentalPlate.position.set(0.85, -0.25, 0);

    const oceanicSlab = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.32, 2.38),
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.6, metalness: 0.2 })
    );
    oceanicSlab.position.set(-0.9, -0.55, 0);
    oceanicSlab.rotation.z = -0.35;

    const oceanWater = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 0.25, 2.38),
      new THREE.MeshStandardMaterial({ color: '#0284C7', transparent: true, opacity: 0.7, roughness: 0.2 })
    );
    oceanWater.position.set(-1.25, -0.08, 0);

    const volcanoCone = new THREE.Mesh(
      new THREE.ConeGeometry(1.05, 1.35, 32, 1, true),
      new THREE.MeshStandardMaterial({ color: '#4B443E', roughness: 0.9, side: THREE.DoubleSide })
    );
    volcanoCone.position.set(0.85, 0.72, 0);

    const magmaConduit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.22, 1.9, 16),
      new THREE.MeshStandardMaterial({
        color: '#F97316',
        emissive: '#EA580C',
        emissiveIntensity: 1.2,
        roughness: 0.3,
      })
    );
    magmaConduit.position.set(0.85, 0.35, 0);

    const craterGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 16, 16),
      new THREE.MeshStandardMaterial({
        color: '#FDE047',
        emissive: '#F59E0B',
        emissiveIntensity: 1.4,
      })
    );
    craterGlow.position.set(0.85, 1.36, 0);

    volcanoGroup.add(
      asthenoBase,
      continentalPlate,
      oceanicSlab,
      oceanWater,
      volcanoCone,
      magmaConduit,
      craterGlow
    );
    volcanoGroup.visible = false;
    scene.add(volcanoGroup);

    // Raycasting for globe pins
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      if (modeRef.current !== 'globe') return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickablePins, false);
      if (hits.length > 0 && hits[0].object.userData.pin) {
        setSelectedPin(hits[0].object.userData.pin);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    // Resize observer
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Animation loop paced properly for both GPU and software WebGL
    const clock = new THREE.Clock();
    let frameId = 0;
    let currentExplode = explodeRef.current;
    let lastResetSignal = resetSignalRef.current;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      const delta = Math.min(clock.getDelta(), 0.1);
      const m = modeRef.current;

      globeGroup.visible = m === 'globe';
      interiorGroup.visible = m === 'interior';
      atmoGroup.visible = m === 'atmosphere';
      volcanoGroup.visible = m === 'volcano';

      if (lastResetSignal !== resetSignalRef.current) {
        lastResetSignal = resetSignalRef.current;
        camera.position.set(0, 1.5, 5.4);
        controls.target.set(0, 0, 0);
        controls.update();
      }

      if (autoSpinRef.current) {
        if (m === 'globe') earthSphere.rotation.y += delta * 0.22;
        if (m === 'globe') cloudShell.rotation.y += delta * 0.26;
        if (m === 'interior') interiorGroup.rotation.y += delta * 0.18;
        if (m === 'atmosphere') atmoGroup.rotation.y += delta * 0.16;
        if (m === 'volcano') volcanoGroup.rotation.y += delta * 0.12;
      }

      // Smooth exponential damping for exploded views
      currentExplode = THREE.MathUtils.damp(currentExplode, explodeRef.current, 6, delta);
      outerCore.position.x = -currentExplode * 0.35;
      mantle.position.x = currentExplode * 0.45;
      crust.position.x = currentExplode * 0.95;

      atmoShells.forEach((shell, idx) => {
        shell.position.x = currentExplode * (idx + 1) * 0.16;
      });

      craterGlow.scale.setScalar(1 + Math.sin(clock.elapsedTime * 3) * 0.1);

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      earthTexture.dispose();
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-5">
      {/* Header */}
      <div className="clay-card rounded-[28px] p-6 sm:p-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#54806F] dark:text-[#7FB39D] font-medium mb-1">
            WebGL Three.js 3D प्रयोगशाला · घुमाने के लिए ड्रैग करें, ज़ूम के लिए स्क्रॉल करें
          </p>
          <h1 className="font-editorial text-3xl font-bold text-[#231F20] dark:text-[#F3EFE9]">
            3D पृथ्वी एवं भूवैज्ञानिक संरचना अन्वेषक
          </h1>
        </div>
      </div>

      {/* 3D Viewport Stage with Unobstructed Center & Collapsible Bottom Dock */}
      <div className="relative w-full h-[540px] sm:h-[600px] rounded-[28px] overflow-hidden clay-card bg-[#13161A]">
        {/* Top-Left Minimal Info Overlay (solid/rgba surface, no backdrop-blur over WebGL) */}
        <div className="absolute top-4 left-4 z-10 max-w-sm rounded-2xl bg-[#1A1D22]/90 border border-white/10 p-4 text-[#F2EDE6] pointer-events-auto">
          {mode === 'globe' && (
            <div className="space-y-1.5">
              <div className="text-[11px] text-[#CE8994] font-medium">
                चयनित ग्लोब बिंदु (पिन पर क्लिक करें)
              </div>
              <div className="text-sm font-bold">{selectedPin.nameHi}</div>
              <p className="text-xs text-[#D5CFC6] leading-relaxed">{selectedPin.summaryHi}</p>
            </div>
          )}
          {mode === 'interior' && (
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#F59E0B]">पृथ्वी की 4 प्रमुख आंतरिक परतें</div>
              {INTERIOR_LAYERS.map((l) => (
                <div key={l.nameHi} className="text-[11px] leading-snug">
                  <span className="font-semibold text-white">{l.nameHi}</span>{' '}
                  <span className="font-mono-tabular text-[#A7A098]">({l.depthHi})</span>: {l.factHi}
                </div>
              ))}
            </div>
          )}
          {mode === 'atmosphere' && (
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#60A5FA]">वायुमंडल की 5 संकेंद्रित परतें</div>
              {ATMOSPHERE_LAYERS.map((l) => (
                <div key={l.nameHi} className="text-[11px] leading-snug">
                  <span className="font-semibold text-white">{l.nameHi}</span>{' '}
                  <span className="font-mono-tabular text-[#A7A098]">({l.altHi})</span>: {l.factHi}
                </div>
              ))}
            </div>
          )}
          {mode === 'volcano' && (
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#F97316]">सबडक्शन ज़ोन व ज्वालामुखी संरचना</div>
              <p className="text-xs text-[#D5CFC6] leading-relaxed">
                भारी महासागरीय प्लेट के महाद्वीपीय प्लेट के नीचे धँसने से दुर्बलतामंडल में मैग्मा बनता है, जो नलिका द्वारा ऊपर उठकर मिश्रित ज्वालामुखी शंकु व क्रेटर का निर्माण करता है।
              </p>
            </div>
          )}
        </div>

        {/* Dedicated Three.js Canvas Mount */}
        {webglError ? (
          <div className="w-full h-full flex items-center justify-center p-6 text-center text-[#F2EDE6] text-sm">
            {webglError}
          </div>
        ) : (
          <div ref={mountRef} className="w-full h-full" />
        )}

        {/* Unified Collapsible Bottom Control Dock (per Three.js Skill §5) */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 w-[min(900px,94%)] flex flex-col items-center">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-t-xl bg-[#1A1D22]/95 border border-white/15 text-[11px] text-[#F2EDE6] cursor-pointer"
          >
            {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            <span>{dockCollapsed ? 'नियंत्रण दिखाएँ' : 'नियंत्रण छिपाएँ'}</span>
          </button>

          {!dockCollapsed && (
            <div className="w-full rounded-2xl bg-[#1A1D22]/95 border border-white/15 p-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#F2EDE6]">
              {/* Model Switcher */}
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'globe', label: '3D पृथ्वी ग्लोब' },
                  { id: 'interior', label: 'आंतरिक संरचना' },
                  { id: 'atmosphere', label: 'वायुमंडल परतें' },
                  { id: 'volcano', label: 'ज्वालामुखी व प्लेट' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id as ModelMode)}
                    className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      mode === m.id
                        ? 'bg-[#CE8994] text-[#161719]'
                        : 'bg-white/10 text-[#F2EDE6] hover:bg-white/15'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {/* Controls: Explode slider (interior/atmosphere) + Auto-spin + Reset */}
              <div className="flex flex-wrap items-center gap-3">
                {(mode === 'interior' || mode === 'atmosphere') && (
                  <label className="flex items-center gap-2 whitespace-nowrap">
                    <span className="text-[11px] text-[#D5CFC6]">परत विस्तार:</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={explodeFactor}
                      onChange={(e) => setExplodeFactor(Number(e.target.value))}
                      className="w-24 accent-[#CE8994]"
                    />
                  </label>
                )}

                {mode === 'globe' && (
                  <select
                    aria-label="त्वरित स्थान चुनें"
                    value={selectedPin.id}
                    onChange={(e) => {
                      const found = pinLookup.find((p) => p.id === e.target.value);
                      if (found) setSelectedPin(found);
                    }}
                    className="bg-white/10 text-[#F2EDE6] rounded-lg px-2.5 py-1.5 text-xs border border-white/10"
                  >
                    {pinLookup.map((p) => (
                      <option key={p.id} value={p.id} className="bg-[#1A1D22] text-white">
                        {p.nameHi}
                      </option>
                    ))}
                  </select>
                )}

                <button
                  type="button"
                  onClick={() => setAutoSpin((s) => !s)}
                  className={`px-3 py-1.5 rounded-lg text-xs cursor-pointer ${
                    autoSpin ? 'bg-[#5FA7A3] text-[#161719] font-medium' : 'bg-white/10 text-[#F2EDE6]'
                  }`}
                >
                  {autoSpin ? 'घूर्णन चालू' : 'घूर्णन बंद'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    resetSignalRef.current += 1;
                  }}
                  aria-label="कैमरा रीसेट"
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
