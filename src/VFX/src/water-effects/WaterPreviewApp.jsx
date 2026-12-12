import { Canvas } from "@react-three/fiber";
import { folder, Leva, useControls } from "leva";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { Scene } from "./Scene.jsx";

const pageStyle = {
  position: "fixed",
  inset: 0,
  overflow: "hidden",
  background: "#000000",
  color: "white",
  fontFamily: "system-ui, sans-serif",
};

const titleStyle = {
  position: "fixed",
  zIndex: 1,
  top: 20,
  left: 20,
  margin: 0,
  fontSize: 18,
  letterSpacing: "0.04em",
};

export function App() {
  const { ballMaxHeight, waterFile, waveHeight, waveSpeed, width, depth, wireframe } = useControls("Water Preview", {
    waterFile: {
      value: "caustics",
      label: "Water file",
      options: {
        "WaterCaustics.jsx": "caustics",
        "WaterEvanWallace.jsx": "evanWallace",
        "WaterThreeJS.jsx": "threeJS",
        "WaterReactFiber.jsx": "reactFiber",
      },
    },
    "Water Settings": folder({
      ballMaxHeight: {
        value: 4,
        min: 1,
        max: 12,
        step: 0.25,
        label: "Ball max height",
      },
      waveHeight: { value: 1, min: 0, max: 2, step: 0.05 },
      waveSpeed: { value: 0.8, min: 0, max: 3, step: 0.05 },
      width: { value: 14, min: 2, max: 30, step: 0.5 },
      depth: { value: 9, min: 2, max: 30, step: 0.5 },
      wireframe: false,
    }),
  });

  return (
    <main style={pageStyle}>
      <h1 style={titleStyle}>React Three Fiber</h1>
      <Leva collapsed={false} />
      <Canvas dpr={[1, 2]} shadows>
        <Scene
          ballMaxHeight={ballMaxHeight}
          depth={depth}
          waterFile={waterFile}
          waveHeight={waveHeight}
          waveSpeed={waveSpeed}
          width={width}
          wireframe={wireframe}
        />
      </Canvas>
    </main>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
