"use client";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OC } from "three-stdlib";

export type Cmd = { type: "in" | "out" | "left" | "right" | "reset"; id: number } | null;
function Model({ url, onReady }: { url: string; onReady: () => void }) {
  const { scene } = useGLTF(url, false, false);
  const obj = useMemo(() => {
    const o = scene.clone(true); const b = new THREE.Box3().setFromObject(o); const c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
    const k = 2.2 / Math.max(s.x, s.y * 1.25, s.z); o.scale.setScalar(k); o.position.set(-c.x * k, -b.min.y * k, -c.z * k); return o;
  }, [scene]);
  const { invalidate } = useThree();
  useEffect(() => { onReady(); invalidate(); }, [obj, onReady, invalidate]);
  return <primitive object={obj} />;
}
function Rig({ cmd }: { cmd: Cmd }) {
  const ref = useRef<OC>(null); const { invalidate } = useThree();
  useEffect(() => {
    const c = ref.current; if (!c || !cmd) return;
    if (cmd.type === "reset") c.reset();
    else {
      const off = c.object.position.clone().sub(c.target); const s = new THREE.Spherical().setFromVector3(off);
      if (cmd.type === "in") s.radius = Math.max(2.2, s.radius * 0.82); if (cmd.type === "out") s.radius = Math.min(6.5, s.radius * 1.2);
      if (cmd.type === "left") s.theta -= Math.PI / 10; if (cmd.type === "right") s.theta += Math.PI / 10;
      c.object.position.copy(c.target).add(new THREE.Vector3().setFromSpherical(s)); c.update();
    }
    invalidate();
  }, [cmd, invalidate]);
  return <OrbitControls ref={ref} makeDefault target={[0, 0.72, 0]} enablePan={false} minDistance={2.2} maxDistance={6.5} minPolarAngle={0.35} maxPolarAngle={Math.PI / 2 - 0.03} />;
}
export default function ModelCanvas({ url, cmd, onReady, onFail }: { url: string; cmd: Cmd; onReady: () => void; onFail: () => void }) {
  return (
    <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [-1.5, 1.55, 3.5], fov: 36 }} gl={{ antialias: true, alpha: true, toneMappingExposure: 1.05 }}
      onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", onFail)}>
      <Suspense fallback={null}>
        <Model url={url} onReady={onReady} />
        <Environment resolution={256} frames={1}>
          <color attach="background" args={["#0b1524"]} />
          <Lightformer intensity={3.2} color="#ffeed8" position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[5, 4, 1]} />
          <Lightformer intensity={2.2} color="#fff3e2" position={[-3, 2, 5]} scale={[4, 3, 1]} />
          <Lightformer intensity={1.4} color="#7fa6e8" position={[5, 2, -2]} rotation-y={-Math.PI / 2} scale={[5, 3, 1]} />
        </Environment>
        <spotLight position={[1.5, 5, 3]} angle={0.5} penumbra={1} intensity={34} color="#ffeedb" />
        <ContactShadows position={[0, 0.002, 0]} opacity={0.8} scale={5} blur={2.2} far={1.6} frames={1} color="#000" />
      </Suspense>
      <Rig cmd={cmd} />
    </Canvas>
  );
}
