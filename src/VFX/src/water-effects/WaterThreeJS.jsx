import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import {
  DataTexture,
  PlaneGeometry,
  RGBAFormat,
  RepeatWrapping,
  UnsignedByteType,
  Vector3,
} from "three";
import { Water as ThreeWater } from "three/addons/objects/Water.js";

function createProceduralNormalMap(resolution = 256) {
  const data = new Uint8Array(resolution * resolution * 4);
  const circle = Math.PI * 2;

  for (let y = 0; y < resolution; y += 1) {
    for (let x = 0; x < resolution; x += 1) {
      const u = x / resolution;
      const v = y / resolution;
      const dx =
        Math.cos((u * 3 + v) * circle) * 0.55 +
        Math.cos((u * 7 - v * 2) * circle) * 0.28;
      const dz =
        Math.sin((v * 4 + u) * circle) * 0.55 +
        Math.sin((v * 9 - u * 3) * circle) * 0.28;
      const length = Math.hypot(dx, 1, dz);
      const offset = (y * resolution + x) * 4;

      data[offset] = ((-dx / length) * 0.5 + 0.5) * 255;
      data[offset + 1] = (1 / length * 0.5 + 0.5) * 255;
      data[offset + 2] = ((-dz / length) * 0.5 + 0.5) * 255;
      data[offset + 3] = 255;
    }
  }

  const texture = new DataTexture(
    data,
    resolution,
    resolution,
    RGBAFormat,
    UnsignedByteType,
  );
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

export function WaterThreeJS({ size, waveSpeed, wireframe }) {
  const normalMap = useMemo(() => createProceduralNormalMap(), []);
  const water = useMemo(
    () =>
      new ThreeWater(new PlaneGeometry(1, 1), {
        alpha: 0.96,
        distortionScale: 4,
        sunColor: "#fff4e5",
        sunDirection: new Vector3(5, 6, 4).normalize(),
        textureHeight: 512,
        textureWidth: 512,
        waterColor: "#0077b6",
        waterNormals: normalMap,
      }),
    [normalMap],
  );

  useEffect(() => {
    water.material.wireframe = wireframe;
    water.material.needsUpdate = true;
  }, [water, wireframe]);

  useFrame((_, delta) => {
    water.material.uniforms.time.value += delta * waveSpeed;
  });

  return (
    <primitive
      object={water}
      castShadow
      receiveShadow
      rotation={[-Math.PI / 2, 0, 0]}
      scale={[size, size, 1]}
    />
  );
}
