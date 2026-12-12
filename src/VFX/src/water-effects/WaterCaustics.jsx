import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  Color,
  DoubleSide,
  FrontSide,
  Plane,
  PlaneGeometry,
  Vector2,
  Vector3,
} from "three";
import { Reflector } from "three/addons/objects/Reflector.js";

const poolVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying float vWorldY;

  void main() {
    vUv = uv;
    vWorldY = (modelMatrix * vec4(position, 1.0)).y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const poolFragmentShader = /* glsl */ `
  uniform vec3 poolColor;
  uniform float time;
  uniform vec2 tileScale;
  uniform float causticStrength;

  varying vec2 vUv;
  varying float vWorldY;

  float causticLayer(vec2 point, float phase) {
    vec2 warped = point;
    warped.x += sin(point.y * 1.7 + time * 0.9 + phase) * 0.65;
    warped.y += sin(point.x * 1.4 - time * 0.7 + phase) * 0.65;

    float waveA = sin(warped.x + sin(warped.y + time));
    float waveB = sin(warped.y * 1.15 + sin(warped.x - time * 0.8));
    float ridge = 1.0 - abs((waveA + waveB) * 0.5);
    return pow(clamp(ridge, 0.0, 1.0), 18.0);
  }

  void main() {
    vec2 causticUv = vUv * tileScale * 1.15;
    float caustics = causticLayer(causticUv, 0.0);
    caustics += causticLayer(causticUv * 1.27 + 3.1, 2.4) * 0.65;

    vec2 tileUv = fract(vUv * tileScale);
    float tileEdge = min(
      min(tileUv.x, 1.0 - tileUv.x),
      min(tileUv.y, 1.0 - tileUv.y)
    );
    float grout = 1.0 - smoothstep(0.018, 0.045, tileEdge);

    float submerged = 1.0 - smoothstep(-0.04, 0.08, vWorldY);
    vec3 dryTileColor = vec3(0.38, 0.40, 0.42);
    vec3 color = mix(dryTileColor, poolColor, submerged);
    color += vec3(0.32, 0.95, 1.0) * min(caustics, 1.0) * causticStrength * submerged;
    color = mix(color, vec3(0.015, 0.09, 0.12), grout * 0.72);

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const wallFragmentShader = /* glsl */ `
  uniform vec3 poolColor;
  uniform vec2 tileScale;

  varying vec2 vUv;
  varying float vWorldY;

  void main() {
    vec2 tileUv = fract(vUv * tileScale);
    float tileEdge = min(
      min(tileUv.x, 1.0 - tileUv.x),
      min(tileUv.y, 1.0 - tileUv.y)
    );
    float grout = 1.0 - smoothstep(0.018, 0.045, tileEdge);
    float submerged = 1.0 - smoothstep(-0.04, 0.08, vWorldY);
    vec3 dryTileColor = vec3(0.38, 0.40, 0.42);
    vec3 color = mix(dryTileColor, poolColor, submerged);
    color = mix(color, vec3(0.015, 0.09, 0.12), grout * 0.72);

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const waterVertexShader = /* glsl */ `
  uniform float time;
  uniform float waveHeight;

  varying vec2 vUv;
  varying float vWave;

  float waterHeight(vec2 point) {
    float wave = sin(point.x * 16.0 + time * 0.75) * 0.09;
    wave += sin(point.y * 21.0 - time * 0.6) * 0.065;
    wave += sin((point.x - point.y) * 31.0 + time * 0.45) * 0.03;
    return wave * waveHeight;
  }

  void main() {
    float height = waterHeight(uv - 0.5);
    vUv = uv;
    vWave = height;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy, height, 1.0);
  }
`;

const waterFragmentShader = /* glsl */ `
  uniform float time;

  varying vec2 vUv;
  varying float vWave;

  vec2 randomPoint(vec2 cell) {
    float x = dot(cell, vec2(127.1, 311.7));
    float y = dot(cell, vec2(269.5, 183.3));
    return fract(sin(vec2(x, y)) * 43758.5453);
  }

  float movingCellEdges(vec2 uv) {
    vec2 point = uv * 11.0;
    vec2 cell = floor(point);
    vec2 local = fract(point);
    float nearest = 10.0;
    float secondNearest = 10.0;

    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 neighbor = vec2(float(x), float(y));
        vec2 random = randomPoint(cell + neighbor);
        vec2 animated = 0.5 + 0.42 * sin(time * 0.55 + random * 6.2831);
        float distanceToPoint = length(neighbor + animated - local);

        if (distanceToPoint < nearest) {
          secondNearest = nearest;
          nearest = distanceToPoint;
        } else if (distanceToPoint < secondNearest) {
          secondNearest = distanceToPoint;
        }
      }
    }

    return exp(-42.0 * abs(secondNearest - nearest));
  }

  void main() {
    float flowA = sin(vUv.x * 34.0 + sin(vUv.y * 13.0) + time * 0.8);
    float flowB = sin(vUv.y * 29.0 - sin(vUv.x * 17.0) - time * 0.65);
    float ridge = pow(clamp(1.0 - abs((flowA + flowB) * 0.5), 0.0, 1.0), 10.0);
    float cellsA = movingCellEdges(vUv + vec2(time * 0.012, 0.0));
    float cellsB = movingCellEdges(vUv * 1.37 + vec2(2.4, -1.7));
    float waterDetail = clamp(cellsA + cellsB * 0.55 + ridge * 0.35, 0.0, 1.0);

    vec3 topColor = vec3(0.04, 0.52, 0.66);
    vec3 undersideColor = vec3(0.015, 0.25, 0.34);
    vec3 color = gl_FrontFacing ? topColor : undersideColor;
    color += vec3(0.42, 0.92, 1.0) * waterDetail * (gl_FrontFacing ? 0.42 : 0.95);
    color += vWave * vec3(0.1, 0.35, 0.42);

    gl_FragColor = vec4(color, gl_FrontFacing ? 0.42 : 0.88);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const translucentReflectorShader = {
  ...Reflector.ReflectorShader,
  name: "TranslucentWaterReflector",
  uniforms: {
    ...Reflector.ReflectorShader.uniforms,
    opacity: { value: 0.3 },
  },
  fragmentShader: Reflector.ReflectorShader.fragmentShader
    .replace(
      "uniform sampler2D tDiffuse;",
      "uniform sampler2D tDiffuse;\nuniform float opacity;",
    )
    .replace(
      "vec4( blendOverlay( base.rgb, color ), 1.0 )",
      "vec4( blendOverlay( base.rgb, color ), opacity )",
    ),
};

function PoolPanel({
  causticStrength = 0,
  geometry,
  position,
  rotation = [0, 0, 0],
  sharedUniforms,
  tiles,
}) {
  const uniforms = useMemo(
    () => ({
      causticStrength: { value: causticStrength },
      poolColor: sharedUniforms.poolColor,
      tileScale: { value: new Vector2(tiles[0], tiles[1]) },
      time: sharedUniforms.time,
    }),
    [causticStrength, sharedUniforms, tiles[0], tiles[1]],
  );

  return (
    <mesh castShadow position={position} rotation={rotation} receiveShadow>
      <planeGeometry args={geometry} />
      <shaderMaterial
        fragmentShader={causticStrength > 0 ? poolFragmentShader : wallFragmentShader}
        key={causticStrength > 0 ? "caustic-floor" : "static-pool-wall"}
        side={FrontSide}
        uniforms={uniforms}
        vertexShader={poolVertexShader}
      />
    </mesh>
  );
}

function CausticPool({ depth, width }) {
  const uniforms = useMemo(
    () => ({
      poolColor: { value: new Color("#08677a") },
      time: { value: 0 },
    }),
    [],
  );

  useFrame((_, delta) => {
    uniforms.time.value += delta;
  });

  return (
    <group>
      <PoolPanel
        geometry={[width, depth]}
        position={[0, -3, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        sharedUniforms={uniforms}
        tiles={[width, depth]}
      />
      <PoolPanel
        geometry={[width, 4]}
        position={[0, -1, -depth / 2]}
        sharedUniforms={uniforms}
        tiles={[width, 4]}
      />
      <PoolPanel
        geometry={[width, 4]}
        position={[0, -1, depth / 2]}
        rotation={[0, Math.PI, 0]}
        sharedUniforms={uniforms}
        tiles={[width, 4]}
      />
      <PoolPanel
        geometry={[depth, 4]}
        position={[-width / 2, -1, 0]}
        rotation={[0, Math.PI / 2, 0]}
        sharedUniforms={uniforms}
        tiles={[depth, 4]}
      />
      <mesh
        position={[0, -2.99, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[width, depth]} />
        <shadowMaterial color="#000000" opacity={0.48} transparent />
      </mesh>
      <PoolPanel
        geometry={[depth, 4]}
        position={[width / 2, -1, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        sharedUniforms={uniforms}
        tiles={[depth, 4]}
      />
    </group>
  );
}

const BALL_RADIUS = 0.8;
const POOL_FLOOR = -3;
const BALL_START_HEIGHT = POOL_FLOOR + BALL_RADIUS;

function MovableBall({ depth, maxHeight, width }) {
  const ball = useRef();
  const canvas = useThree((state) => state.gl.domElement);
  const camera = useThree((state) => state.camera);
  const dragging = useRef(false);
  const dragPlane = useMemo(() => new Plane(), []);
  const dragPlaneNormal = useMemo(() => new Vector3(), []);
  const dragOffset = useMemo(() => new Vector3(), []);
  const intersection = useMemo(() => new Vector3(), []);

  const clampBall = (position) => {
    const xLimit = Math.max(0, width / 2 - BALL_RADIUS);
    const zLimit = Math.max(0, depth / 2 - BALL_RADIUS);
    position.x = Math.max(-xLimit, Math.min(xLimit, position.x));
    position.y = Math.max(
      POOL_FLOOR + BALL_RADIUS,
      Math.min(maxHeight, position.y),
    );
    position.z = Math.max(-zLimit, Math.min(zLimit, position.z));
  };

  useEffect(() => {
    if (ball.current) clampBall(ball.current.position);
  }, [depth, maxHeight, width]);

  const stopDragging = (event) => {
    if (!dragging.current) return;

    dragging.current = false;
    event.stopPropagation();
    event.nativeEvent.preventDefault();
    event.target.releasePointerCapture?.(event.pointerId);
    canvas.dispatchEvent(new CustomEvent("object-drag", { detail: false }));
    document.body.style.cursor = "default";
  };

  return (
    <mesh
      ref={ball}
      castShadow
      position={[1.5, BALL_START_HEIGHT, 0]}
      receiveShadow
      userData={{ draggableBall: true }}
      onPointerDown={(event) => {
        if (event.button !== 0) return;

        event.stopPropagation();
        event.nativeEvent.preventDefault();
        event.nativeEvent.stopImmediatePropagation();
        dragging.current = true;
        camera.getWorldDirection(dragPlaneNormal);
        dragPlane.setFromNormalAndCoplanarPoint(
          dragPlaneNormal,
          ball.current.position,
        );
        event.ray.intersectPlane(dragPlane, intersection);
        dragOffset.copy(ball.current.position).sub(intersection);
        event.target.setPointerCapture?.(event.pointerId);
        canvas.dispatchEvent(new CustomEvent("object-drag", { detail: true }));
        document.body.style.cursor = "grabbing";
      }}
      onPointerMove={(event) => {
        if (!dragging.current) return;

        event.stopPropagation();
        event.nativeEvent.preventDefault();
        event.nativeEvent.stopImmediatePropagation();
        if (event.ray.intersectPlane(dragPlane, intersection)) {
          intersection.add(dragOffset);
          clampBall(intersection);
          ball.current.position.copy(intersection);
        }
      }}
      onPointerUp={stopDragging}
      onPointerCancel={stopDragging}
      onPointerOver={() => {
        if (!dragging.current) document.body.style.cursor = "grab";
      }}
      onPointerOut={() => {
        if (!dragging.current) document.body.style.cursor = "default";
      }}
    >
      <sphereGeometry args={[BALL_RADIUS, 64, 32]} />
      <meshLambertMaterial color="#55d5e8" />
    </mesh>
  );
}

function CausticsWaterSurface({ depth, waveHeight, waveSpeed, width, wireframe }) {
  const reflector = useMemo(() => {
    const surface = new Reflector(new PlaneGeometry(width, depth), {
      clipBias: 0.003,
      color: "#4d8f99",
      multisample: 4,
      shader: translucentReflectorShader,
      textureHeight: 1024,
      textureWidth: 1024,
    });
    surface.material.transparent = true;
    surface.material.depthWrite = false;
    surface.renderOrder = 2;
    return surface;
  }, [depth, width]);

  return (
    <group>
      <mesh
        position={[0, 0.012, 0]}
        renderOrder={4}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[width, depth]} />
        <shadowMaterial
          color="#00141d"
          depthWrite={false}
          opacity={0.38}
          transparent
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshBasicMaterial
          color="#159bb5"
          depthWrite={false}
          opacity={0.42}
          side={DoubleSide}
          transparent
          wireframe={wireframe}
        />
      </mesh>
      <primitive
        object={reflector}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={!wireframe}
      />
    </group>
  );
}

export function WaterCaustics({ ballMaxHeight, depth, waveHeight, waveSpeed, width, wireframe }) {
  return (
    <group>
      <CausticPool depth={depth} width={width} />
      <CausticsWaterSurface
        depth={depth}
        waveHeight={waveHeight}
        waveSpeed={waveSpeed}
        width={width}
        wireframe={wireframe}
      />
      <MovableBall depth={depth} maxHeight={ballMaxHeight} width={width} />
    </group>
  );
}
