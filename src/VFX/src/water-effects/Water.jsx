import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useRef } from 'react';
import { BufferAttribute, Color, DoubleSide } from 'three';

const deepWater = new Color('#0353a4');
const surfaceWater = new Color('#12c9e8');
const foam = new Color('#f4fbff');
const vertexColor = new Color();

export default function WaterEffect({ position, size = 8, waveSpeed = 1.8 }) {
    const surface = useRef();

    useLayoutEffect(() => {
        const geometry = surface.current.geometry;
        const colors = new Float32Array(geometry.attributes.position.count * 3);
        geometry.setAttribute('color', new BufferAttribute(colors, 3));
    }, []);

    useFrame(({ clock }) => {
        const geometry = surface.current.geometry;
        const positions = geometry.attributes.position;
        const colors = geometry.attributes.color;
        const time = clock.elapsedTime * waveSpeed;

        for (let index = 0; index < positions.count; index += 1) {
            const x = positions.getX(index);
            const y = positions.getY(index);
            const broadWave = Math.sin(x * 5.5 + time * 1.3) * 0.055;
            const crossWave = Math.sin(y * 7 - time * 0.9) * 0.035;
            const detailWave = Math.sin((x + y) * 13 + time * 2.1) * 0.018;
            const height = broadWave + crossWave + detailWave;
            positions.setZ(index, height);

            const waterMix = Math.min(1, Math.max(0, (height + 0.1) / 0.18));
            const foamMix = Math.min(1, Math.max(0, (height - 0.055) / 0.045));
            vertexColor.copy(deepWater).lerp(surfaceWater, waterMix).lerp(foam, foamMix);
            colors.setXYZ(index, vertexColor.r, vertexColor.g, vertexColor.b);
        }

        positions.needsUpdate = true;
        colors.needsUpdate = true;
        geometry.computeVertexNormals();
    });

    return (
        <group position={position}>
            <mesh
                ref={surface}
                castShadow
                receiveShadow
                rotation={[-Math.PI / 2, 0, 0]}
                scale={[size, size, 1]}
            >
                <planeGeometry args={[1, 1, 72, 72]} />
                <meshPhysicalMaterial
                    clearcoat={0.7}
                    clearcoatRoughness={0.12}
                    metalness={0.05}
                    opacity={0.96}
                    roughness={0.2}
                    side={DoubleSide}
                    transparent
                    vertexColors
                />
            </mesh>
            <mesh position={[0, -0.09, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={size}>
                <planeGeometry />
                <meshStandardMaterial color="#012f66" roughness={0.35} />
            </mesh>
        </group>
    );
}
