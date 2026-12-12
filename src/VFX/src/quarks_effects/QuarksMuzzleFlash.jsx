import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
    BatchedParticleRenderer,
    Bezier,
    ColorOverLife,
    ColorRange,
    ConeEmitter,
    ConstantColor,
    ConstantValue,
    FrameOverLife,
    IntervalValue,
    ParticleSystem,
    PiecewiseBezier,
    PointEmitter,
    RandomColor,
    RenderMode,
    RotationOverLife,
    SizeOverLife
} from 'three.quarks';

function createMaterial(texture, blending = THREE.AdditiveBlending) {
    return new THREE.MeshBasicMaterial({
        map: texture,
        blending,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false
    });
}

function addSystem(group, renderer, texture, options) {
    const system = new ParticleSystem({
        duration: options.duration,
        looping: false,
        startLife: options.startLife,
        startSpeed: options.startSpeed,
        startSize: options.startSize,
        startRotation: options.startRotation,
        startColor: options.startColor,
        worldSpace: options.worldSpace,
        maxParticle: options.maxParticle,
        emissionOverTime: new ConstantValue(0),
        emissionBursts: [{
            time: 0,
            count: options.count,
            cycle: 1,
            interval: 0.01,
            probability: 1
        }],
        shape: options.shape,
        material: createMaterial(texture, options.blending),
        startTileIndex: new ConstantValue(options.tile),
        uTileCount: 10,
        vTileCount: 10,
        renderMode: options.renderMode,
        renderOrder: options.renderOrder
    });

    options.behaviors?.forEach((behavior) => system.addBehavior(behavior));
    system.emitter.position.copy(options.offset || new THREE.Vector3());
    group.add(system.emitter);
    renderer.addSystem(system);
    return system;
}

function createFlash(renderer, texture, position) {
    const group = new THREE.Group();
    const systems = [];
    const fade = new PiecewiseBezier([[new Bezier(1, 0.95, 0.75, 0), 0]]);

    systems.push(addSystem(group, renderer, texture, {
        duration: 1,
        startLife: new IntervalValue(0.1, 0.2),
        startSpeed: new ConstantValue(0),
        startSize: new ConstantValue(4),
        startColor: new ConstantColor(new THREE.Vector4(1, 0.58, 0.17, 1)),
        worldSpace: false,
        maxParticle: 10,
        count: new ConstantValue(1),
        shape: new PointEmitter(),
        tile: 1,
        renderMode: RenderMode.BillBoard,
        renderOrder: 0,
        behaviors: [new SizeOverLife(fade)]
    }));

    const muzzleOptions = {
        duration: 1,
        startLife: new IntervalValue(0.1, 0.2),
        startSpeed: new ConstantValue(0),
        startSize: new IntervalValue(1, 5),
        startColor: new ConstantColor(new THREE.Vector4(1, 1, 1, 1)),
        worldSpace: false,
        maxParticle: 5,
        count: new ConstantValue(1),
        shape: new PointEmitter(),
        tile: 91,
        renderMode: RenderMode.LocalSpace,
        renderOrder: 2,
        offset: new THREE.Vector3(1, 0, 0),
        behaviors: [
            new ColorOverLife(new ColorRange(new THREE.Vector4(1, 0.38, 0.12, 1), new THREE.Vector4(1, 0.83, 0.3, 1))),
            new SizeOverLife(fade),
            new FrameOverLife(new PiecewiseBezier([[new Bezier(91, 94, 97, 100), 0]]))
        ]
    };
    systems.push(addSystem(group, renderer, texture, muzzleOptions));
    systems.push(addSystem(group, renderer, texture, {
        ...muzzleOptions,
        startRotation: new IntervalValue(-Math.PI, Math.PI),
        count: new ConstantValue(2),
        tile: 81,
        renderMode: RenderMode.BillBoard,
        behaviors: [
            new ColorOverLife(new ColorRange(new THREE.Vector4(1, 0.95, 0.82, 1), new THREE.Vector4(1, 0.38, 0.12, 1))),
            new FrameOverLife(new PiecewiseBezier([[new Bezier(81, 84.3, 87.6, 91), 0]]))
        ]
    }));

    systems.push(addSystem(group, renderer, texture, {
        duration: 2.5,
        startLife: new IntervalValue(0.6, 0.8),
        startSpeed: new IntervalValue(0.1, 3),
        startSize: new IntervalValue(0.75, 1.5),
        startRotation: new IntervalValue(-Math.PI, Math.PI),
        startColor: new RandomColor(new THREE.Vector4(0.63, 0.63, 0.63, 0.31), new THREE.Vector4(1, 1, 1, 0.54)),
        worldSpace: true,
        maxParticle: 10,
        count: new ConstantValue(5),
        shape: new ConeEmitter({ angle: Math.PI / 9, radius: 0.3, thickness: 1, arc: Math.PI * 2 }),
        tile: 81,
        blending: THREE.NormalBlending,
        renderMode: RenderMode.BillBoard,
        renderOrder: -2,
        offset: new THREE.Vector3(1, 0, 0),
        behaviors: [
            new ColorOverLife(new ColorRange(new THREE.Vector4(1, 1, 1, 1), new THREE.Vector4(1, 1, 1, 0))),
            new RotationOverLife(new IntervalValue(-Math.PI / 4, Math.PI / 4)),
            new FrameOverLife(new PiecewiseBezier([[new Bezier(28, 31, 34, 37), 0]]))
        ]
    }));

    group.position.copy(position);
    return { group, systems };
}

export default function QuarksMuzzleFlashGrid({
    position = [0, 0, 0],
    isPlaying = true,
    staggered = false,
    grid = true,
    moving = false
}) {
    const { scene } = useThree();
    const rendererRef = useRef(null);
    const movingGroupRef = useRef(null);
    const systemsRef = useRef([]);
    const flashSystemsRef = useRef([]);
    const startedFlashesRef = useRef(0);
    const elapsedRef = useRef(0);

    useEffect(() => {
        const texture = new THREE.TextureLoader().load((import.meta.env.BASE_URL + 'quarks/quarksMuzzleFlash/texture1.png'));
        texture.colorSpace = THREE.SRGBColorSpace;
        const renderer = new BatchedParticleRenderer();
        const center = position?.isVector3 ? position.clone() : new THREE.Vector3(...position);
        const flashes = [];
        const systems = [];
        const flashSystems = [];

        const flashCount = grid ? 100 : 1;
        for (let index = 0; index < flashCount; index += 1) {
            const flash = createFlash(renderer, texture, new THREE.Vector3(
                center.x + (grid ? Math.floor(index / 10) * 2 - 10 : 0),
                center.y,
                center.z + (grid ? (index % 10) * 2 - 10 : 0)
            ));
            flash.group.visible = true;
            flash.systems.forEach((system) => systems.push(system));
            flashSystems.push(flash.systems);
            flashes.push(flash.group);
            scene.add(flash.group);
        }

        scene.add(renderer);
        rendererRef.current = renderer;
        movingGroupRef.current = grid ? null : flashes[0];
        systemsRef.current = systems;
        flashSystemsRef.current = flashSystems;
        if (!staggered) systems.forEach((system) => system.restart());

        return () => {
            rendererRef.current = null;
            movingGroupRef.current = null;
            systemsRef.current = [];
            flashSystemsRef.current = [];
            startedFlashesRef.current = 0;
            elapsedRef.current = 0;
            flashes.forEach((group) => {
                group.traverse((child) => {
                    if (child.type === 'ParticleEmitter') scene.remove(child);
                });
                scene.remove(group);
            });
            systems.forEach((system) => {
                renderer.deleteSystem(system);
                system.dispose();
                system.material.dispose();
            });
            scene.remove(renderer);
            renderer.dispose?.();
            texture.dispose();
        };
    }, [position, scene, staggered, grid]);

    useFrame((_, delta) => {
        if (!isPlaying) return;
        if (moving && movingGroupRef.current) {
            movingGroupRef.current.position.x += delta * 4;
        }
        if (staggered) {
            elapsedRef.current += delta;
            const nextFlashCount = Math.min(
                flashSystemsRef.current.length,
                Math.floor(elapsedRef.current / 0.08) + 1
            );
            while (startedFlashesRef.current < nextFlashCount) {
                flashSystemsRef.current[startedFlashesRef.current]
                    ?.forEach((system) => system.restart());
                startedFlashesRef.current += 1;
            }
        }
        rendererRef.current?.update(Math.min(delta, 0.05));
    }, [isPlaying]);

    return null;
}
