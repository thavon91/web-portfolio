import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const DEFAULT_POSITION = [8, 7, 10];
const DEFAULT_TARGET = [0, 0, 0];

export function Camera({ position = DEFAULT_POSITION, target = DEFAULT_TARGET, fov = 70 }) {
  const camera = useThree((state) => state.camera);
  const canvas = useThree((state) => state.gl.domElement);
  const controls = useRef();

  useEffect(() => {
    camera.position.set(...position);
    camera.fov = fov;
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  }, [camera, fov, position, target]);

  useEffect(() => {
    const orbitControls = new OrbitControls(camera, canvas);
    orbitControls.enableDamping = true;
    orbitControls.dampingFactor = 0.08;
    orbitControls.minDistance = 2;
    orbitControls.maxDistance = 50;
    orbitControls.target.set(...target);
    orbitControls.update();
    controls.current = orbitControls;
    const handleObjectDrag = (event) => {
      orbitControls.enabled = !event.detail;
    };
    canvas.addEventListener("object-drag", handleObjectDrag);

    return () => {
      canvas.removeEventListener("object-drag", handleObjectDrag);
      orbitControls.dispose();
      controls.current = undefined;
    };
  }, [camera, canvas, target]);

  useFrame(() => controls.current?.update());

  return null;
}
