import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
    BatchedParticleRenderer,
    ConstantColor,
    QuarksLoader,
    QuarksUtil
} from 'three.quarks';

function createJampaTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext('2d');
    const center = 128;

    context.clearRect(0, 0, 256, 256);
    context.translate(center, center);
    context.shadowColor = 'rgba(255, 24, 48, 0.9)';
    context.shadowBlur = 18;

    for (let index = 0; index < 5; index += 1) {
        context.save();
        context.rotate((index * Math.PI * 2) / 5);
        const petal = context.createRadialGradient(0, -48, 8, 0, -48, 62);
        petal.addColorStop(0, '#fff5e8');
        petal.addColorStop(0.42, '#ff4960');
        petal.addColorStop(1, '#d90028');
        context.fillStyle = petal;
        context.beginPath();
        context.ellipse(0, -48, 31, 61, 0, 0, Math.PI * 2);
        context.fill();
        context.restore();
    }

    context.shadowBlur = 8;
    const centerGradient = context.createRadialGradient(0, 0, 2, 0, 0, 31);
    centerGradient.addColorStop(0, '#fff7a8');
    centerGradient.addColorStop(0.45, '#ff9f1c');
    centerGradient.addColorStop(1, '#ef2512');
    context.fillStyle = centerGradient;
    context.beginPath();
    context.arc(0, 0, 29, 0, Math.PI * 2);
    context.fill();

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
}

function replaceParticleMaterials(object, texture) {
    object.traverse((child) => {
        const materials = child.material
            ? (Array.isArray(child.material) ? child.material : [child.material])
            : [];
        materials.forEach((material) => {
            material.map = texture;
            material.color?.set(0xffffff);
            material.transparent = true;
            material.depthWrite = false;
            material.needsUpdate = true;
        });

        const particleSystem = child.system;
        if (particleSystem) {
            particleSystem.texture = texture;
            particleSystem.startColor = new ConstantColor(new THREE.Vector4(1, 0.04, 0.01, 1));
            particleSystem.behaviors = particleSystem.behaviors.filter(
                (behavior) => !['ColorOverLife', 'FrameOverLife'].includes(behavior.constructor.name)
            );
            const mainBurst = particleSystem.emissionBursts?.[0];
            if (mainBurst?.count?.value >= 15) mainBurst.count.value += 2;
            particleSystem.uTileCount = 1;
            particleSystem.vTileCount = 1;
            particleSystem.blendTiles = false;
            particleSystem.material.color?.set(0xffffff);
            particleSystem.material.blending = THREE.AdditiveBlending;
            particleSystem.material.toneMapped = false;
            particleSystem.material.transparent = true;
            particleSystem.material.depthWrite = false;
            particleSystem.material.needsUpdate = true;
        }
    });
}

export default function QuarksJampaEmitterDemo({ position = [0, 0, 0], isPlaying = true }) {
    const { scene } = useThree();
    const rendererRef = useRef(null);

    useEffect(() => {
        const texture = createJampaTexture();
        let disposed = false;
        const renderer = new BatchedParticleRenderer();
        const center = position?.isVector3 ? position.clone() : new THREE.Vector3(...position);
        const loadedObjects = [];
        rendererRef.current = renderer;
        scene.add(renderer);

        new QuarksLoader().load((import.meta.env.BASE_URL + 'quarks/subEmitter2.json'), (template) => {
            if (disposed) return;
            replaceParticleMaterials(template, texture);

            const effect = template.clone(true);
            effect.position.copy(center);
            QuarksUtil.setAutoDestroy(effect, true);
            QuarksUtil.addToBatchRenderer(effect, renderer);
            QuarksUtil.play(effect);
            loadedObjects.push(effect);
            scene.add(effect);
        }, undefined, (error) => {
            console.error('Unable to load Jampa flower emitter demo', error);
        });

        return () => {
            disposed = true;
            loadedObjects.forEach((object) => {
                object.traverse((child) => {
                    if (child.type === 'ParticleEmitter') {
                        renderer.deleteSystem(child.system);
                        child.system.dispose();
                    }
                });
                scene.remove(object);
            });
            scene.remove(renderer);
            renderer.dispose?.();
            texture.dispose();
            rendererRef.current = null;
        };
    }, [position, scene]);

    useFrame((_, delta) => {
        if (!isPlaying) return;
        rendererRef.current?.update(Math.min(delta, 0.05));
    }, [isPlaying]);

    return null;
}
