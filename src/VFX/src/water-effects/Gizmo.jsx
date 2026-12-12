import { addAfterEffect, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import {
  CanvasTexture,
  ConeGeometry,
  Mesh,
  MeshBasicMaterial,
  SpriteMaterial,
  SRGBColorSpace,
} from "three";
import { ViewHelper } from "three/addons/helpers/ViewHelper.js";

const AXES = {
  posX: { color: "#ff4466", label: "X", position: [1, 0, 0], rotation: [0, 0, -Math.PI / 2] },
  posY: { color: "#88ff44", label: "Y", position: [0, 1, 0], rotation: [0, 0, 0] },
  posZ: { color: "#4488ff", label: "Z", position: [0, 0, 1], rotation: [Math.PI / 2, 0, 0] },
};

function createLabelTexture(label, color) {
  const labelCanvas = document.createElement("canvas");
  labelCanvas.width = 64;
  labelCanvas.height = 64;

  const context = labelCanvas.getContext("2d");
  context.font = "bold 42px Arial";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = color;
  context.fillText(label, 32, 34);

  const texture = new CanvasTexture(labelCanvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function addArrowStyle(viewHelper) {
  const coneGeometry = new ConeGeometry(0.12, 0.3, 16);
  const arrowMaterials = [];

  for (const child of viewHelper.children) {
    const axis = AXES[child.userData.type];

    if (child.isSprite && axis) {
      child.material.map.dispose();
      child.material.dispose();
      child.material = new SpriteMaterial({
        map: createLabelTexture(axis.label, axis.color),
        depthTest: false,
        toneMapped: false,
      });
      child.position.set(...axis.position).multiplyScalar(1.35);
      child.scale.setScalar(0.62);

      const material = new MeshBasicMaterial({
        color: axis.color,
        depthTest: false,
        toneMapped: false,
      });
      const arrow = new Mesh(coneGeometry, material);
      arrow.position.set(...axis.position).multiplyScalar(0.92);
      arrow.rotation.set(...axis.rotation);
      viewHelper.add(arrow);
      arrowMaterials.push(material);
    } else if (child.isSprite) {
      child.material.opacity = 0;
    }
  }

  return () => {
    coneGeometry.dispose();
    arrowMaterials.forEach((material) => material.dispose());
  };
}

export function Gizmo({ showGrid = true }) {
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const canvas = useThree((state) => state.gl.domElement);
  const helper = useRef();

  useEffect(() => {
    const viewHelper = new ViewHelper(camera, canvas);
    if (viewHelper.location) {
      viewHelper.location.left = 12;
      viewHelper.location.bottom = 12;
    }
    viewHelper.center.set(0, 0, 0);
    const removeArrowStyle = addArrowStyle(viewHelper);
    helper.current = viewHelper;

    const handleClick = (event) => viewHelper.handleClick(event);
    const stopAfterRender = addAfterEffect(() => {
      const autoClear = gl.autoClear;
      gl.autoClear = false;
      viewHelper.render(gl);
      gl.autoClear = autoClear;
    });
    canvas.addEventListener("click", handleClick);

    return () => {
      canvas.removeEventListener("click", handleClick);
      stopAfterRender();
      removeArrowStyle();
      viewHelper.dispose();
      if (helper.current === viewHelper) helper.current = undefined;
    };
  }, [camera, canvas, gl]);

  useFrame((_, delta) => {
    const viewHelper = helper.current;
    if (!viewHelper) return;

    if (viewHelper.animating) viewHelper.update(delta);
  });

  return showGrid ? (
    <gridHelper
      args={[20, 20, "#52606d", "#2f3943"]}
      position={[0, -1.2, 0]}
    />
  ) : null;
}
