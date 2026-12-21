import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';

/** Studio environment for physically based metal reflections */
export const StudioEnv: React.FC = () => {
  const {gl, scene} = useThree();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.15;
  }, [gl, scene]);
  return null;
};

export const goldMaterial = () =>
  new THREE.MeshPhysicalMaterial({color: new THREE.Color('#D6B57A'), metalness: 1, roughness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.15});

const QuestionMesh: React.FC<{start: number}> = ({start}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const geo = useMemo(() => {
    const pts = [
      [-0.62, 0.55], [-0.5, 0.92], [-0.12, 1.12], [0.32, 1.06], [0.6, 0.78], [0.56, 0.42],
      [0.3, 0.16], [0.06, -0.04], [0.0, -0.32],
    ].map(([x, y]) => new THREE.Vector3(x, y, 0));
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
    return new THREE.TubeGeometry(curve, 160, 0.15, 40, false);
  }, []);
  const mat = useMemo(goldMaterial, []);
  const s = spring({frame: f - start, fps, config: {damping: 10, stiffness: 90, mass: 0.9}});
  const t = f - start;
  const spin = (1 - s) * Math.PI * 4 + t * 0.045;
  return (
    <group scale={0.2 + 0.8 * s} rotation={[0.12, spin, Math.sin(t * 0.06) * 0.08]} position={[0, Math.sin(t * 0.08) * 0.08, 0]}>
      <mesh geometry={geo} material={mat} position={[0, 0.12, 0]} />
      <mesh material={mat} position={[-0.62, 0.67, 0]}>
        <sphereGeometry args={[0.15, 32, 32]} />
      </mesh>
      <mesh material={mat} position={[0, -0.2, 0]}>
        <sphereGeometry args={[0.15, 32, 32]} />
      </mesh>
      <mesh material={mat} position={[0, -0.72, 0]}>
        <sphereGeometry args={[0.2, 48, 48]} />
      </mesh>
    </group>
  );
};

/** Large golden 3D question mark rendered with Three.js */
export const GoldenQuestionMark: React.FC<{size: number; start: number}> = ({size, start}) => (
  <ThreeCanvas width={size} height={size} camera={{position: [0, 0, 4.2], fov: 40}} gl={{antialias: true, alpha: true}}>
    <StudioEnv />
    <ambientLight intensity={0.4} />
    <directionalLight position={[3, 4, 5]} intensity={2.4} color="#FFF1D6" />
    <pointLight position={[-3, -1, 3]} intensity={30} color="#DCECF8" />
    <QuestionMesh start={start} />
  </ThreeCanvas>
);
