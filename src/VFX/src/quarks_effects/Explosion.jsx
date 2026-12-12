import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { BatchedParticleRenderer, QuarksLoader, QuarksUtil } from 'three.quarks';

export default function Explosion({ position = [0, 0, 0], isPlaying = true }) {
    const { scene } = useThree();
    const rendererRef = useRef(null);

    useEffect(() => {
        let disposed = false;
        const batchRenderer = new BatchedParticleRenderer();
        const center = position?.isVector3 ? position.clone() : { x: position[0], y: position[1], z: position[2] };
        const instances = [];
        rendererRef.current = batchRenderer;
        scene.add(batchRenderer);

        new QuarksLoader().load((import.meta.env.BASE_URL + 'quarks/explosion/ps.json'), (template) => {
            if (disposed) return;

            const effect = template.clone(true);
            effect.position.set(center.x, center.y, center.z);
            QuarksUtil.setAutoDestroy(effect, true);
            QuarksUtil.addToBatchRenderer(effect, batchRenderer);
            QuarksUtil.play(effect);
            instances.push(effect);
            scene.add(effect);
        }, undefined, (error) => {
            console.error('Unable to load Quarks explosion demo', error);
        });

        return () => {
            disposed = true;
            instances.forEach((effect) => {
                QuarksUtil.runOnAllParticleEmitters(effect, (emitter) => {
                    batchRenderer.deleteSystem(emitter.system);
                    emitter.system.dispose();
                });
                scene.remove(effect);
            });
            scene.remove(batchRenderer);
            batchRenderer.dispose?.();
            rendererRef.current = null;
        };
    }, [position, scene]);

    useFrame((_, delta) => {
        if (!isPlaying) return;
        rendererRef.current?.update(Math.min(delta, 0.05));
    }, [isPlaying]);

    return null;
}