import React from 'react';
import ReactDOM from 'react-dom/client';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Plane, Preload } from '@react-three/drei';
import { Suspense, useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { folder, Leva, useControls } from 'leva';
import QuarksSmoke from './quarks_effects/QuarksSmoke';
import QuarksJampaEmitterDemo from './quarks_effects/QuarksJampaEmitter';
import QuarksExplosion from './quarks_effects/Explosion';
import QuarksMuzzleFlashGrid from './quarks_effects/QuarksMuzzleFlash';
import QuarksMuzzleFlash2 from './quarks_effects/QuarksMuzzleFlash2';
import { Scene as WaterProjectScene } from './water-effects/Scene';
import App from './App';
import './style.css';

function PostProcessing() {
    return (
        <EffectComposer>
            <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.9} intensity={2.5} />
        </EffectComposer>
    );
}

function WaterPreviewScene() {
    const controls = useControls('Water Preview', {
        waterFile: {
            value: 'caustics',
            label: 'Water file',
            options: {
                'WaterCaustics.jsx': 'caustics',
                'WaterEvanWallace.jsx': 'evanWallace',
                'WaterThreeJS.jsx': 'threeJS',
                'WaterReactFiber.jsx': 'reactFiber'
            }
        },
        'Water Settings': folder({
            ballMaxHeight: { value: 4, min: 1, max: 12, step: 0.25, label: 'Ball max height' },
            waveHeight: { value: 1, min: 0, max: 2, step: 0.05 },
            waveSpeed: { value: 0.8, min: 0, max: 3, step: 0.05 },
            width: { value: 14, min: 2, max: 30, step: 0.5 },
            depth: { value: 9, min: 2, max: 30, step: 0.5 },
            wireframe: false
        })
    });

    return (
        <>
            <Leva collapsed={false} />
            <Canvas dpr={[1, 2]} shadows camera={{ position: [9, 6, 11], fov: 70 }}>
                <WaterProjectScene {...controls} />
            </Canvas>
        </>
    );
}

function GroundPattern({ onClick, showPattern }) {
    return (
        <Plane
            args={[220, 220]}
            rotation={[-Math.PI / 2, 0, 0]}
            name="ground"
            onClick={onClick}
        >
            {showPattern ? (
                <shaderMaterial
                    toneMapped={false}
                    vertexShader={`
                    varying vec2 vUv;
                    varying vec3 vWorldPosition;

                    void main() {
                        vUv = uv;
                        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
                        vWorldPosition = worldPosition.xyz;
                        gl_Position = projectionMatrix * viewMatrix * worldPosition;
                    }
                `}
                    fragmentShader={`
                    precision highp float;

                    varying vec2 vUv;
                    varying vec3 vWorldPosition;

                    float boxDistance(vec2 point, vec2 halfSize) {
                        vec2 distanceToEdge = abs(point) - halfSize;
                        return length(max(distanceToEdge, 0.0))
                            + min(max(distanceToEdge.x, distanceToEdge.y), 0.0);
                    }

                    void main() {
                        vec2 world = (vUv - 0.5) * 220.0;
                        vec2 marker = fract(world / 2.35 + 0.5) - 0.5;
                        vec2 markerPixel = fwidth(marker);
                        float markerFootprint = max(markerPixel.x, markerPixel.y);
                        float markerHalfWidth = max(0.010, min(markerFootprint * 0.18, 0.05));
                        float markerHalfLength = max(0.085, min(markerFootprint * 0.60, 0.25));

                        float horizontalDistance = boxDistance(marker, vec2(markerHalfLength, markerHalfWidth));
                        float verticalDistance = boxDistance(marker, vec2(markerHalfWidth, markerHalfLength));
                        float crossDistance = min(horizontalDistance, verticalDistance);
                        float crossAA = max(fwidth(crossDistance) * 0.75, 0.0001);
                        float crossMark = 1.0 - smoothstep(-crossAA, crossAA, crossDistance);

                        vec2 majorCoordinates = world / 23.5;
                        vec2 majorCell = fract(majorCoordinates);
                        vec2 edgeDistance = min(majorCell, 1.0 - majorCell);
                        vec2 majorPixel = max(fwidth(majorCoordinates), vec2(0.00001));
                        vec2 edgeDistancePixels = edgeDistance / majorPixel;
                        float nearestEdgePixels = min(edgeDistancePixels.x, edgeDistancePixels.y);
                        float majorLines = 1.0 - smoothstep(0.55, 1.05, nearestEdgePixels);

                        vec3 color = vec3(0.018, 0.019, 0.032);
                        color = mix(color, vec3(0.16, 0.18, 0.48), crossMark * 0.8);
                        color = mix(color, vec3(0.34, 0.36, 0.48), majorLines * 0.88);
                        gl_FragColor = vec4(color, 1.0);
                    }
                    `}
                />
            ) : (
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            )}
        </Plane>
    );
}

function Scene({ type, isPlaying }) {
    const [explosions, setExplosions] = useState([]);
    const nextExplosionId = useRef(0);

    useEffect(() => {
        setExplosions([]);
    }, [type]);

    const handleClick = useCallback((e) => {
        e.stopPropagation();
        if (e.nativeEvent?.button !== 0) return;
        if (e.object?.name === 'ground') {
            const point = e.point.clone();
            point.y = 0.1;
            setExplosions((prev) => [...prev, {
                id: nextExplosionId.current++,
                type,
                position: point,
                time: 0
            }]);
        }
    }, [type]);

    useFrame((_, delta) => {
        if (!isPlaying || explosions.length === 0) return;
        setExplosions((prev) => prev
            .map((explosion) => ({ ...explosion, time: explosion.time + delta }))
            .filter((explosion) => explosion.time < 2.5));
    });

    return (
        <>
            <color attach="background" args={['#08080f']} />
            <fog attach="fog" args={['#08080f', 30, 150]} />
            <ambientLight intensity={0.6} color="#334466" />
            <hemisphereLight intensity={0.5} skyColor="#334455" groundColor="#111122" />
            <pointLight position={[20, 30, 20]} intensity={1.2} color="#ffffff" />
            <pointLight position={[-20, 20, -20]} intensity={0.6} color="#0066ff" />
            <spotLight position={[30, 50, 30]} angle={0.3} penumbra={1} intensity={0.5} castShadow />
            <GroundPattern onClick={handleClick} showPattern={type !== 'water'} />
            {explosions.map((explosion) => {
                const EffectComponent = {
                    'quarks-smoke': QuarksSmoke,
                    'quarks-jampa-emitter-demo': QuarksJampaEmitterDemo,
                    'quarks-explosion': QuarksExplosion,
                }[explosion.type] || QuarksSmoke;
                const Effect = explosion.type === 'quarks-muzzle-flash'
                    ? QuarksMuzzleFlashGrid
                    : explosion.type === 'quarks-muzzle-flash-2'
                        ? QuarksMuzzleFlash2
                        : EffectComponent;

                return (
                    <Suspense key={explosion.id} fallback={null}>
                        <Effect position={explosion.position} isPlaying={isPlaying} />
                    </Suspense>
                );
            })}
            <OrbitControls
                enableDamping
                dampingFactor={0.05}
                autoRotate={false}
                maxPolarAngle={Math.PI / 2.2}
                minDistance={15}
                maxDistance={80}
            />
            <Preload all />
        </>
    );
}

export function VFXScene({ type, isPlaying = true }) {
    if (type === 'water') return <WaterPreviewScene />;

    return (
        <Canvas
            frameloop="always"
            camera={{ position: [25, 18, 25], fov: 50 }}
            gl={{
                antialias: true,
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.1,
                powerPreference: 'high-performance',
                shadowMap: { enabled: true, type: THREE.PCFSoftShadowMap }
            }}
            style={{ width: '100%', height: '100%' }}
            dpr={[1, 2]}
        >
            <Suspense fallback={null}>
                <Scene
                    type={type}
                    isPlaying={isPlaying}
                />
            </Suspense>
            <PostProcessing />
        </Canvas>
    );
}

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);
