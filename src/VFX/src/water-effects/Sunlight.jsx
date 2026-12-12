import { folder, useControls } from "leva";

const lightControl = (prefix, enabled, intensity, color) => ({
  [`${prefix}Enabled`]: { value: enabled, label: "Enabled" },
  [`${prefix}Intensity`]: {
    value: intensity,
    min: 0,
    max: 10,
    step: 0.1,
    label: "Intensity",
  },
  [`${prefix}Color`]: { value: color, label: "Color" },
});

export function Sunlight() {
  const controls = useControls("Sunlight", {
    "Sunlight Position": folder(
      {
        positionX: {
          value: 5,
          min: -20,
          max: 20,
          step: 0.25,
          label: "Position X",
        },
        positionY: {
          value: 6,
          min: 0.5,
          max: 20,
          step: 0.25,
          label: "Position Y",
        },
        positionZ: {
          value: 4,
          min: -20,
          max: 20,
          step: 0.25,
          label: "Position Z",
        },
      },
      { collapsed: false },
    ),
    "Visible Light": folder(lightControl("visible", true, 3, "#fff4e5"), {
      collapsed: false,
    }),
    "Infrared (IR)": folder(lightControl("infrared", false, 1, "#ff3b20"), {
      collapsed: true,
    }),
    "Ultraviolet (UV)": folder(lightControl("ultraviolet", false, 1, "#7b4dff"), {
      collapsed: true,
    }),
    "X-ray": folder(lightControl("xray", false, 1, "#62d9ff"), {
      collapsed: true,
    }),
  });

  return (
    <>
      <hemisphereLight
        color={controls.visibleColor}
        groundColor="#182238"
        intensity={controls.visibleIntensity * 0.65}
        visible={controls.visibleEnabled}
      />
      <directionalLight
        castShadow
        color={controls.visibleColor}
        intensity={controls.visibleIntensity}
        position={[controls.positionX, controls.positionY, controls.positionZ]}
        shadow-bias={-0.0005}
        shadow-camera-bottom={-10}
        shadow-camera-far={30}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-mapSize-height={2048}
        shadow-mapSize-width={2048}
        visible={controls.visibleEnabled}
      />
      <directionalLight
        color={controls.infraredColor}
        intensity={controls.infraredIntensity}
        position={[-4, 2, 3]}
        visible={controls.infraredEnabled}
      />
      <directionalLight
        color={controls.ultravioletColor}
        intensity={controls.ultravioletIntensity}
        position={[1, 5, -4]}
        visible={controls.ultravioletEnabled}
      />
      <directionalLight
        color={controls.xrayColor}
        intensity={controls.xrayIntensity}
        position={[-3, -1, 5]}
        visible={controls.xrayEnabled}
      />
    </>
  );
}
