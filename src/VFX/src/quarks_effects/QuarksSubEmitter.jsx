import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { BatchedParticleRenderer, QuarksLoader } from 'three.quarks';

function registerEmitters(renderer, object) {
    object.traverse((child) => {
        if (child.type === 'ParticleEmitter') {
            renderer.addSystem(child.system);
        }
    });
    if (object.type === 'ParticleEmitter') {
        renderer.addSystem(object.system);
    }
}

function restartEmitters(object) {
    object.traverse((child) => {
        if (child.type === 'ParticleEmitter') {
            child.system.restart();
        }
    });
    if (object.type === 'ParticleEmitter') {
        object.system.restart();
    }
}

function loadEffect(renderer, url, position, scale = 1) {
    return new Promise((resolve, reject) => {
        new QuarksLoader().load(url, (object) => {
            registerEmitters(renderer, object);
            object.position.copy(position);
            object.scale.setScalar(scale);
            restartEmitters(object);
            resolve(object);
        }, undefined, reject);
    });
}

export default function QuarksSubEmitterDemo({ position = [0, 0, 0], isPlaying = true }) {
    const { scene } = useThree();
    const rendererRef = useRef(null);

    useEffect(() => {
        let disposed = false;
        const renderer = new BatchedParticleRenderer();
        const center = position?.isVector3 ? position.clone() : { x: position[0], y: position[1], z: position[2] };
        const loadedObjects = [];
        rendererRef.current = renderer;
        scene.add(renderer);

        Promise.all([
            loadEffect(renderer, (import.meta.env.BASE_URL + 'quarks/subEmitter2.json'), {
                x: center.x,
                y: center.y,
                z: center.z
            })
        ]).then((objects) => {
            if (disposed) return;
            objects.forEach((object) => {
                loadedObjects.push(object);
                scene.add(object);
            });
        }).catch((error) => {
            console.error('Unable to load Quarks sub-emitter demo', error);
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
            rendererRef.current = null;
        };
    }, [position, scene]);

    useFrame((_, delta) => {
        if (!isPlaying) return;
        rendererRef.current?.update(Math.min(delta, 0.05));
    }, [isPlaying]);

    return null;
}
