import { Camera } from "./Camera.jsx";
import { Gizmo } from "./Gizmo.jsx";
import { Sunlight } from "./Sunlight.jsx";
import { WaterCaustics } from "./WaterCaustics.jsx";
import { WaterEvanWallace } from "./WaterEvanWallace.jsx";
import { Water } from "./WaterReactFiber.jsx";
import { WaterThreeJS } from "./WaterThreeJS.jsx";

const DEFAULT_CAMERA_POSITION = [8, 7, 10];
const DEFAULT_CAMERA_TARGET = [0, 0, 0];
const POOL_CAMERA_POSITION = [9, 6, 11];
const POOL_CAMERA_TARGET = [0, -1.1, 0];

function WaterPreview({ ballMaxHeight, depth, waterFile, waveHeight, waveSpeed, width, wireframe }) {
  const size = Math.min(width, depth);

  if (waterFile === "reactFiber") {
    return <Water size={size} waveSpeed={waveSpeed} wireframe={wireframe} />;
  }

  if (waterFile === "threeJS") {
    return <WaterThreeJS size={size} waveSpeed={waveSpeed} wireframe={wireframe} />;
  }

  if (waterFile === "evanWallace") {
    return (
      <WaterEvanWallace
        depth={depth}
        waveHeight={waveHeight}
        waveSpeed={waveSpeed}
        width={width}
        wireframe={wireframe}
      />
    );
  }

  return (
    <WaterCaustics
      ballMaxHeight={ballMaxHeight}
      depth={depth}
      waveHeight={waveHeight}
      waveSpeed={waveSpeed}
      width={width}
      wireframe={wireframe}
    />
  );
}

export function Scene({ ballMaxHeight, depth, waterFile, waveHeight, waveSpeed, width, wireframe }) {
  const showGround = waterFile !== "caustics";
  const cameraPosition = showGround ? DEFAULT_CAMERA_POSITION : POOL_CAMERA_POSITION;
  const cameraTarget = showGround ? DEFAULT_CAMERA_TARGET : POOL_CAMERA_TARGET;

  return (
    <>
      <Camera position={cameraPosition} target={cameraTarget} />
      <Sunlight />
      <WaterPreview
        ballMaxHeight={ballMaxHeight}
        depth={depth}
        waterFile={waterFile}
        waveHeight={waveHeight}
        waveSpeed={waveSpeed}
        width={width}
        wireframe={wireframe}
      />
      {showGround && (
        <mesh position={[0, -1.2, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[30, 30]} />
          <shadowMaterial color="#000000" opacity={0.45} transparent />
        </mesh>
      )}
      <Gizmo showGrid={showGround} />
    </>
  );
}
