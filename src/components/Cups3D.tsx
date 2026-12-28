import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

export type Cup = {x: number; z: number; up: number; lift?: number; warm: number; yaw: number; tilt?: number; ring?: number};
export type Cam = {pos: [number, number, number]; look: [number, number, number]; fov: number};
export const CUP_H = 0.86;

/** Семь чашек = семь учеников. 0–2 активны, 3–6 перевёрнуты. */
export const CLASS: {x: number; z: number; yaw: number}[] = [
  {x: -1.42, z: 0, yaw: -0.5},
  {x: 0, z: 0, yaw: -0.35},
  {x: 1.42, z: 0, yaw: -1.0},
  {x: 0.74, z: 1.5, yaw: -0.45},
  {x: -0.74, z: 1.5, yaw: -0.6},
  {x: -0.74, z: -1.5, yaw: -0.4},
  {x: 0.74, z: -1.5, yaw: -0.55},
];

export const makeCamera = (cam: Cam, w: number, h: number) => {
  const c = new THREE.PerspectiveCamera(cam.fov, w / h, 0.1, 100);
  c.position.set(...cam.pos);
  c.lookAt(...cam.look);
  c.updateMatrixWorld();
  return c;
};
/** Точная проекция точки сцены в пиксели — графика привязана к реальным координатам чашек. */
export const project = (cam: Cam, p: [number, number, number], w = 1080, h = 1920) => {
  const v = new THREE.Vector3(...p).project(makeCamera(cam, w, h));
  return {x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h};
};

const COOL = new THREE.Color('#7f8797');
const WARM = new THREE.Color('#f6efe4');

const useGeo = () =>
  useMemo(() => {
    const p: [number, number][] = [
      [0, 0.05], [0.27, 0.05], [0.285, 0], [0.33, 0], [0.345, 0.05], [0.42, 0.13], [0.49, 0.27], [0.53, 0.45], [0.55, 0.65], [0.56, 0.835],
      [0.552, 0.858], [0.535, 0.86], [0.522, 0.84], [0.51, 0.65], [0.49, 0.45], [0.45, 0.29], [0.38, 0.17], [0.28, 0.12], [0.14, 0.103], [0.002, 0.1], [0, 0.1],
    ];
    const pts = new THREE.SplineCurve(p.slice(1, -1).map(([x, y]) => new THREE.Vector2(x, y))).getPoints(90);
    const body = new THREE.LatheGeometry([new THREE.Vector2(0, 0.05), ...pts, new THREE.Vector2(0, 0.1)], 96);
    const handle = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([[0.51, 0.7], [0.66, 0.73], [0.8, 0.64], [0.82, 0.47], [0.72, 0.31], [0.47, 0.24]].map(([x, y]) => new THREE.Vector3(x, y, 0))),
      60, 0.044, 16,
    );
    const rim = new THREE.TorusGeometry(0.546, 0.0125, 12, 96);
    const k = document.createElement('canvas');
    k.width = k.height = 256;
    const g = k.getContext('2d')!;
    const r = g.createRadialGradient(128, 128, 30, 128, 128, 128);
    r.addColorStop(0, 'rgba(52,38,22,.75)');
    r.addColorStop(0.45, 'rgba(52,38,22,.42)');
    r.addColorStop(1, 'rgba(52,38,22,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 256, 256);
    return {body, handle, rim, ao: new THREE.CanvasTexture(k)};
  }, []);

const CupMesh: React.FC<{cup: Cup; geo: ReturnType<typeof useGeo>}> = ({cup, geo}) => {
  const lift = cup.lift ?? 0;
  const color = COOL.clone().lerp(WARM, cup.warm);
  const mat = <meshPhysicalMaterial color={color} roughness={0.32} clearcoat={0.55} clearcoatRoughness={0.22} side={THREE.DoubleSide} />;
  return (
    <group position={[cup.x, 0, cup.z]}>
      <mesh rotation-x={-Math.PI / 2} position-y={0.004} scale={1 + lift * 0.5}>
        <planeGeometry args={[1.75, 1.75]} />
        <meshBasicMaterial map={geo.ao} transparent opacity={0.62 / (1 + lift * 3)} depthWrite={false} />
      </mesh>
      {cup.ring ? (
        <mesh rotation-x={-Math.PI / 2} position-y={0.012}>
          <ringGeometry args={[0.7, 0.728, 96, 1, Math.PI / 2, Math.max(0.01, cup.ring) * Math.PI * 2]} />
          <meshBasicMaterial color="#C49A50" side={THREE.DoubleSide} />
        </mesh>
      ) : null}
      <group position-y={CUP_H / 2 + lift + Math.abs(Math.sin(cup.tilt ?? 0)) * 0.5} rotation={[Math.PI * (1 - cup.up), 0, cup.tilt ?? 0]}>
        <group position-y={-CUP_H / 2} rotation-y={cup.up > 0.5 ? cup.yaw : cup.yaw}>
          <mesh geometry={geo.body} castShadow receiveShadow>{mat}</mesh>
          <mesh geometry={geo.handle} castShadow receiveShadow>{mat}</mesh>
          <mesh geometry={geo.rim} position-y={0.856} rotation-x={Math.PI / 2}>
            <meshStandardMaterial color="#c79a4e" metalness={0.75} roughness={0.3} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

const Rig: React.FC<{cam: Cam; bg: string; w: number; h: number}> = ({cam, bg, w, h}) => {
  const {gl, scene, set} = useThree();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.34;
    gl.toneMapping = THREE.NoToneMapping;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.VSMShadowMap;
  }, [gl, scene]);
  scene.background = new THREE.Color(bg);
  const c = useMemo(() => makeCamera(cam, w, h), [JSON.stringify(cam), w, h]);
  React.useLayoutEffect(() => set({camera: c}), [c, set]);
  return null;
};

export const Cups3D: React.FC<{cups: Cup[]; cam: Cam; bg?: string; w?: number; h?: number; light?: number}> = ({cups, cam, bg = '#EDE5D9', w = 1080, h = 1920, light = 1}) => {
  const geo = useGeo();
  return (
    <AbsoluteFill style={{width: w, height: h, backgroundColor: bg}}>
      <ThreeCanvas width={w} height={h} dpr={1} gl={{antialias: true}}>
        <Rig cam={cam} bg={bg} w={w} h={h} />
        <ambientLight intensity={0.55 * light} color="#f3efe9" />
        <directionalLight
          position={[-5, 7.5, 3.5]} intensity={1.75 * light} color="#fff1dc" castShadow
          shadow-mapSize={[1024, 1024]} shadow-radius={9} shadow-blurSamples={14} shadow-bias={-0.0006}
          shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5}
        />
        <directionalLight position={[5, 4, -3]} intensity={0.3 * light} color="#dfe8f7" />
        <mesh rotation-x={-Math.PI / 2} receiveShadow>
          <planeGeometry args={[60, 60]} />
          <shadowMaterial color="#3a2a18" opacity={0.2} />
        </mesh>
        {cups.map((c, i) => <CupMesh key={i} cup={c} geo={geo} />)}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
