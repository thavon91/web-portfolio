import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
    BatchedRenderer,
    Bezier,
    ColorOverLife,
    ConstantColor,
    ConstantValue,
    Gradient,
    IntervalValue,
    ParticleSystem,
    PiecewiseBezier,
    RenderMode,
    SizeOverLife,
    SphereEmitter
} from 'three.quarks';

function createPuffTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;

    const context = canvas.getContext('2d');
    const lobes = [
        [64, 38, 24],
        [39, 57, 23],
        [88, 58, 25],
        [52, 82, 27],
        [79, 83, 24]
    ];

    // A gray offset layer gives each white puff the illustrated shadow in the reference.
    context.fillStyle = '#9b9b9b';
    lobes.forEach(([x, y, radius]) => {
        context.beginPath();
        context.arc(x + 5, y + 8, radius, 0, Math.PI * 2);
        context.fill();
    });

    context.fillStyle = '#ffffff';
    lobes.forEach(([x, y, radius]) => {
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();
    });

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
}

export default function QuarksSmoke({ position, isPlaying = true }) {
    const { scene } = useThree();
    const batchRendererRef = useRef(null);

    useEffect(() => {
        const texture = createPuffTexture();
        const material = new THREE.MeshBasicMaterial({
            map: texture,
            color: 0xffffff,
            transparent: true,
            depthWrite: false,
            alphaTest: 0.02,
            side: THREE.DoubleSide
        });

        const particleSystem = new ParticleSystem({
            duration: 0.35,
            looping: false,
            worldSpace: true,
            shape: new SphereEmitter({ radius: 1.4, thickness: 1 }),
            startLife: new IntervalValue(1.6, 2.35),
            startSpeed: new IntervalValue(2.2, 5.2),
            startSize: new IntervalValue(1.4, 2.8),
            startRotation: new IntervalValue(-Math.PI, Math.PI),
            startColor: new ConstantColor(new THREE.Vector4(1, 1, 1, 1)),
            emissionOverTime: new ConstantValue(0),
            emissionBursts: [{
                time: 0,
                count: new ConstantValue(58),
                cycle: 1,
                interval: 0.1,
                probability: 1
            }],
            material,
            renderMode: RenderMode.BillBoard,
            renderOrder: 5,
            behaviors: [
                new SizeOverLife(new PiecewiseBezier([
                    [new Bezier(0.35, 0.9, 1.18, 1.35), 0]
                ])),
                new ColorOverLife(new Gradient(
                    [
                        [new THREE.Vector3(1, 1, 1), 0],
                        [new THREE.Vector3(0.82, 0.82, 0.82), 1]
                    ],
                    [[0, 0], [1, 0.08], [0.95, 0.72], [0, 1]]
                ))
            ]
        });

        const batchRenderer = new BatchedRenderer();
        particleSystem.emitter.position.copy(position);
        particleSystem.emitter.position.y += 1.1;
        scene.add(particleSystem.emitter);
        scene.add(batchRenderer);
        batchRenderer.addSystem(particleSystem);
        batchRendererRef.current = batchRenderer;

        return () => {
            batchRendererRef.current = null;
            batchRenderer.deleteSystem(particleSystem);
            scene.remove(particleSystem.emitter);
            scene.remove(batchRenderer);
            particleSystem.dispose();
            material.dispose();
            texture.dispose();
        };
    }, [position, scene]);

    useFrame((_, delta) => {
        if (!isPlaying) return;
        batchRendererRef.current?.update(Math.min(delta, 0.05));
    }, [isPlaying]);

    return null;
}
