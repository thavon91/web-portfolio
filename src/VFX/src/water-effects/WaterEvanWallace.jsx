import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import { DoubleSide } from "three";

const vertexShader = /* glsl */ `
  uniform float time;
  uniform float waveHeight;

  varying float vHeight;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  float heightField(vec2 point) {
    float height = sin(point.x * 11.0 + time * 0.7) * 0.018;
    height += sin(point.y * 14.0 - time * 0.55) * 0.013;
    height += sin((point.x + point.y) * 19.0 + time * 0.4) * 0.007;

    return height * waveHeight;
  }

  void main() {
    float height = heightField(position.xy);
    float epsilon = 0.004;
    float left = heightField(position.xy - vec2(epsilon, 0.0));
    float right = heightField(position.xy + vec2(epsilon, 0.0));
    float down = heightField(position.xy - vec2(0.0, epsilon));
    float up = heightField(position.xy + vec2(0.0, epsilon));
    vec3 localNormal = normalize(vec3(left - right, down - up, epsilon * 2.0));
    vec3 displacedPosition = vec3(position.xy, height);
    vec4 worldPosition = modelMatrix * vec4(displacedPosition, 1.0);

    vHeight = height;
    vWorldNormal = normalize(mat3(modelMatrix) * localNormal);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const fragmentShader = /* glsl */ `
  varying float vHeight;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec3 normal = normalize(vWorldNormal);
    vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
    float depthMix = smoothstep(-0.07, 0.08, vHeight);
    vec3 deepColor = vec3(0.0, 0.17, 0.24);
    vec3 shallowColor = vec3(0.03, 0.52, 0.62);
    vec3 refractionColor = mix(deepColor, shallowColor, depthMix);

    float facing = max(dot(viewDirection, normal), 0.0);
    vec3 color = refractionColor * (0.72 + facing * 0.28);

    gl_FragColor = vec4(color, 0.72);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function WaterEvanWallace({ depth, waveHeight, waveSpeed, width, wireframe }) {
  const uniforms = useMemo(
    () => ({
      time: { value: 0 },
      waveHeight: { value: waveHeight },
    }),
    [],
  );

  useFrame((_, delta) => {
    uniforms.time.value += delta * waveSpeed;
    uniforms.waveHeight.value = waveHeight;
  });

  return (
    <mesh
      castShadow
      receiveShadow
      rotation={[-Math.PI / 2, 0, 0]}
      scale={[width, depth, 1]}
    >
      <planeGeometry args={[1, 1, 128, 128]} />
      <shaderMaterial
        fragmentShader={fragmentShader}
        side={DoubleSide}
        transparent
        uniforms={uniforms}
        vertexShader={vertexShader}
        wireframe={wireframe}
      />
    </mesh>
  );
}
