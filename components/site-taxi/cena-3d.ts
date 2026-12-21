/**
 * Cena 3D do bloco 01 (Nossa frota). Carregada sob demanda (import dinâmico) só quando o bloco se
 * aproxima da tela, para não pesar no carregamento da página.
 *
 * Os modelos (public/taxi-3d/*.glb) são uma modelagem procedural APROXIMADA, gerada a partir das
 * fotografias: não são escaneamento nem reconstrução fiel do veículo. Eixos dos GLBs: X vai da
 * traseira (negativo) para a frente (positivo), Y é a altura, Z a largura.
 */
import {
  ACESFilmicToneMapping,
  Box3,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Material,
  Mesh,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  Texture,
  Vector3,
  WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

type V3 = [number, number, number];
export type Ancora = { id: string; fechado: V3; aberto: V3; normal: V3 };
export type Vista = "inicial" | "traseira" | "lateral";

export type Cena = {
  abrir: (aberto: boolean) => void;
  vista: (v: Vista) => void;
  resetar: () => void;
  destruir: () => void;
};

type Opcoes = {
  host: HTMLElement;
  ancoras: Ancora[];
  /** Elemento HTML de cada ponto, posicionado a cada quadro sobre o modelo. */
  elemento: (id: string) => HTMLElement | null;
  reduz: boolean;
  aoInteragir: () => void;
  aoPerderContexto: () => void;
};

const BASE = "/taxi-3d";
const VISTAS: Record<Vista, { pos: V3; alvo: V3 }> = {
  inicial: { pos: [5.4, 2.2, 6.6], alvo: [-0.25, 0.95, 0] },
  traseira: { pos: [-6.9, 2.1, 3.6], alvo: [-1.6, 0.75, 0] },
  lateral: { pos: [-0.2, 1.75, 7.6], alvo: [-0.3, 1.05, 0] },
};

const suave = (t: number) => 1 - Math.pow(1 - t, 3);

export async function criarCena(o: Opcoes): Promise<Cena> {
  const canvas = document.createElement("canvas");
  // testa antes, para não deixar o three.js registrar erros em aparelhos sem WebGL
  const teste = document.createElement("canvas");
  if (!(teste.getContext("webgl2") || teste.getContext("webgl"))) throw new Error("webgl");
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    throw new Error("webgl");
  }
  if (!renderer.getContext()) throw new Error("webgl");

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  canvas.className = "absolute inset-0 size-full";
  canvas.setAttribute("aria-hidden", "true");

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const ambiente = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = ambiente;
  scene.environmentIntensity = 0.55;

  const camera = new PerspectiveCamera(32, 1, 0.1, 80);
  scene.add(new HemisphereLight(0xffffff, 0x2a2e2d, 0.6));
  const sol = new DirectionalLight(0xfff6e6, 2.4);
  sol.position.set(3, 9, 5);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.radius = 6;
  Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 25 });
  scene.add(sol);
  const recorte = new DirectionalLight(0xdfe8ff, 0.8); // luz de recorte, contorno do teto e traseira
  recorte.position.set(-6, 3, -5);
  scene.add(recorte);

  // ----- modelos
  const loader = new GLTFLoader();
  const carregar = (arq: string) =>
    new Promise<Group>((ok, falha) => loader.load(`${BASE}/${arq}`, (g) => ok(g.scene), undefined, falha));
  const [fechado, aberto] = await Promise.all([carregar("taxi-fechado.glb"), carregar("taxi-rampa-aberta.glb")]);

  const materiais = new Map<Group, Material[]>();
  for (const g of [fechado, aberto]) {
    const lista = new Set<Material>();
    g.traverse((obj) => {
      if (!(obj instanceof Mesh)) return;
      obj.castShadow = true;
      obj.receiveShadow = true;
      const m = obj.material as MeshStandardMaterial;
      m.roughness = 0.62;
      m.envMapIntensity = 1;
      lista.add(m);
    });
    materiais.set(g, [...lista]);
    scene.add(g);
  }
  aberto.visible = false;

  // chão: sombra de contato sob o carro, apoiada no ponto mais baixo das rodas
  const piso = new Box3().setFromObject(fechado).min.y;
  const chao = new Mesh(new PlaneGeometry(30, 30), new ShadowMaterial({ color: new Color(0x050606), opacity: 0.55 }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = piso;
  chao.receiveShadow = true;
  scene.add(chao);

  // ----- controles: arraste gira, pinça/ctrl+rolagem aproximam, sem pan
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minDistance = 4.6;
  controls.maxDistance = 12;
  controls.minPolarAngle = Math.PI * 0.3;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.rotateSpeed = 0.7;
  controls.autoRotateSpeed = 0.55;
  controls.autoRotate = !o.reduz;
  // O OrbitControls trava todo gesto de toque (touch-action: none). Liberamos o eixo vertical para a
  // página continuar rolando: o arraste horizontal gira, a pinça aproxima.
  canvas.style.touchAction = "pan-y";
  // A roda do mouse rola a página; só aproxima com ctrl/⌘ (inclui pinça no trackpad).
  const roda = (e: WheelEvent) => {
    if (!e.ctrlKey && !e.metaKey) e.stopImmediatePropagation();
  };
  canvas.addEventListener("wheel", roda, { capture: true });

  let tween: { de: [Vector3, Vector3]; para: [Vector3, Vector3]; t0: number; dur: number } | null = null;
  controls.addEventListener("start", () => {
    controls.autoRotate = false;
    tween = null;
    o.aoInteragir();
  });

  /** Afasta a câmera em telas estreitas para o carro caber inteiro. */
  const ajuste = () => Math.max(1, 1.12 / camera.aspect);

  const irPara = (v: Vista, instantaneo = o.reduz) => {
    const { pos, alvo } = VISTAS[v];
    const a = new Vector3(...alvo);
    const p = new Vector3(...pos).sub(a).multiplyScalar(ajuste()).add(a);
    if (instantaneo) {
      tween = null;
      camera.position.copy(p);
      controls.target.copy(a);
      controls.update();
      return;
    }
    tween = { de: [camera.position.clone(), controls.target.clone()], para: [p, a], t0: performance.now(), dur: 1100 };
  };

  // ----- transição entre carro fechado e rampa aberta (dissolve)
  let fade: { mostra: Group; esconde: Group; t0: number } | null = null;
  const opacidade = (g: Group, v: number) => {
    for (const m of materiais.get(g) ?? []) {
      m.transparent = v < 1;
      m.depthWrite = v > 0.5;
      m.opacity = v;
    }
  };
  let estadoAberto = false;

  // ----- tamanho e visibilidade
  const tamanho = () => {
    const w = o.host.clientWidth;
    const h = Math.max(o.host.clientHeight, 200);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    controls.maxDistance = 12 * ajuste();
    controls.minDistance = 4.6 * Math.min(ajuste(), 1.4);
  };
  const ro = new ResizeObserver(tamanho);
  ro.observe(o.host);
  o.host.appendChild(canvas);
  tamanho();
  irPara("inicial", true);

  let naTela = true;
  const io = new IntersectionObserver(([e]) => (naTela = e.isIntersecting));
  io.observe(o.host);

  const perdeu = (e: Event) => {
    e.preventDefault();
    o.aoPerderContexto();
  };
  canvas.addEventListener("webglcontextlost", perdeu);

  // ----- pontos de interesse projetados sobre o modelo
  const tmp = new Vector3();
  const olhar = new Vector3();
  const posicionarPontos = () => {
    const w = o.host.clientWidth;
    const h = o.host.clientHeight;
    for (const a of o.ancoras) {
      const el = o.elemento(a.id);
      if (!el) continue;
      tmp.set(...(estadoAberto ? a.aberto : a.fechado));
      olhar.copy(camera.position).sub(tmp).normalize();
      const frente = olhar.dot(new Vector3(...a.normal).normalize()) > -0.05;
      tmp.project(camera);
      const x = (tmp.x * 0.5 + 0.5) * w;
      const y = (-tmp.y * 0.5 + 0.5) * h;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      el.dataset.oculto = frente && !fade ? "false" : "true";
    }
  };

  let raf = 0;
  const quadro = (agora: number) => {
    raf = requestAnimationFrame(quadro);
    if (!naTela || document.hidden) return;
    if (tween) {
      const t = Math.min(1, (agora - tween.t0) / tween.dur);
      const k = suave(t);
      camera.position.lerpVectors(tween.de[0], tween.para[0], k);
      controls.target.lerpVectors(tween.de[1], tween.para[1], k);
      if (t === 1) tween = null;
    }
    if (fade) {
      const t = Math.min(1, (agora - fade.t0) / 600);
      opacidade(fade.mostra, t);
      opacidade(fade.esconde, 1 - t);
      if (t === 1) {
        fade.esconde.visible = false;
        fade = null;
      }
    }
    controls.update();
    renderer.render(scene, camera);
    posicionarPontos();
  };
  raf = requestAnimationFrame(quadro);

  return {
    abrir(abrir) {
      if (abrir === estadoAberto) return;
      estadoAberto = abrir;
      const mostra = abrir ? aberto : fechado;
      const esconde = abrir ? fechado : aberto;
      mostra.visible = true;
      if (o.reduz) {
        opacidade(mostra, 1);
        esconde.visible = false;
      } else {
        opacidade(mostra, 0);
        fade = { mostra, esconde, t0: performance.now() };
      }
      controls.autoRotate = false;
      irPara(abrir ? "traseira" : "inicial");
    },
    vista(v) {
      controls.autoRotate = false;
      irPara(v);
    },
    resetar() {
      irPara("inicial");
      controls.autoRotate = !o.reduz && !estadoAberto;
    },
    destruir() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("wheel", roda, { capture: true });
      canvas.removeEventListener("webglcontextlost", perdeu);
      controls.dispose();
      scene.traverse((obj) => {
        if (!(obj instanceof Mesh)) return;
        obj.geometry.dispose();
        for (const m of [obj.material].flat() as MeshStandardMaterial[]) {
          for (const v of Object.values(m)) if (v instanceof Texture) v.dispose();
          m.dispose();
        }
      });
      ambiente.dispose();
      pmrem.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
