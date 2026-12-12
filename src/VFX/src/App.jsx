import { useState, useRef, useEffect } from 'react';
import { VFXScene } from './main.jsx';

function getButtonType(button) {
    if (button.name === 'Smoke') return 'quarks-smoke';
    if (button.name === 'Jampa Emitter Demo') return 'quarks-jampa-emitter-demo';
    if (button.name === 'Explosion') return 'quarks-explosion';
    if (button.name === 'Muzzle Flash') return 'quarks-muzzle-flash';
    if (button.name === 'Quarks Muzzle Flash 2') return 'quarks-muzzle-flash-2';
    return undefined;
}

export default function App() {
    const [currentType, setCurrentType] = useState('quarks-smoke');
    const [isPlaying, setIsPlaying] = useState(true);
    const [rightPanelWidth, setRightPanelWidth] = useState(300);
    const isResizingRightPanel = useRef(false);
    const isWaterSelected = currentType === 'water';

    useEffect(() => {
        const handleMouseMove = (event) => {
            if (!isResizingRightPanel.current) return;
            const maxWidth = window.innerWidth - 24;
            const nextWidth = Math.min(maxWidth, Math.max(190, window.innerWidth - event.clientX - 24));
            setRightPanelWidth(nextWidth);
        };

        const handleMouseUp = () => {
            isResizingRightPanel.current = false;
            document.body.style.cursor = '';
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, []);

    const rightButtons = [
        { name: 'Snow', icon: '❄️', desc: 'Coming soon' },
        { name: 'Smoke', icon: '🌫️', desc: 'Billowing cloud' },
        { name: 'Jampa Emitter Demo', icon: '🫧', desc: 'Flower parent and child particles' },
        { name: 'Explosion', icon: '🫧', desc: 'Flower parent and child particles' },
        { name: 'Sparks', icon: '✨', desc: 'Bright scatter' },
        { name: 'Magic / Spell', icon: '🪄', desc: 'Arcane burst' },
        { name: 'Blood / Hit Effects', icon: '🩸', desc: 'Impact spray' },
        { name: 'Dust & Dirt', icon: '💨', desc: 'Debris cloud' },
        { name: 'Energy Effects', icon: '🔵', desc: 'Charged pulse' },
        { name: 'Muzzle Flash', icon: '🔫', desc: 'Firing burst' },
        { name: 'Quarks Muzzle Flash 2', icon: '🔫', desc: 'Firing burst variant' },
        { name: 'Projectile VFX', icon: '🚀', desc: 'Flying charge' },
        { name: 'Impact Effects', icon: '💥', desc: 'Collision burst' },
        { name: 'Destruction VFX', icon: '🧱', desc: 'Breaking debris' },
        { name: 'Weather VFX', icon: '🌧️', desc: 'Atmospheric field' },
        { name: 'Portal / Teleport', icon: '🌀', desc: 'Rift transition' },
        { name: 'Aura / Glow', icon: '✨', desc: 'Radiant halo' }
    ];

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.code === 'Space' && !isWaterSelected) {
                e.preventDefault();
                setIsPlaying((playing) => !playing);
                return;
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isWaterSelected]);

    return (
        <div style={{ width: '100vw', height: '100vh' }}>
            <nav className="engine-switcher" aria-label="Effect views">
                <button
                    type="button"
                    className={`engine-switcher-btn ${!isWaterSelected ? 'active' : ''}`}
                    aria-pressed={!isWaterSelected}
                    onClick={() => {
                        setCurrentType('quarks-smoke');
                        setIsPlaying(true);
                    }}
                >
                    Quarks
                </button>
                <button
                    type="button"
                    className={`engine-switcher-btn ${isWaterSelected ? 'active' : ''}`}
                    aria-pressed={isWaterSelected}
                    onClick={() => {
                        setCurrentType('water');
                        setIsPlaying(true);
                    }}
                >
                    Water
                </button>
            </nav>

            <VFXScene type={currentType} isPlaying={isPlaying} />

            {!isWaterSelected && <div className="playback-controls" aria-label="Playback controls">
                <button type="button" onClick={() => setIsPlaying((playing) => !playing)}>
                    {isPlaying ? 'Pause' : 'Play'}
                </button>
                <span className="playback-hint">Space: Pause / Play</span>
            </div>}

            {!isWaterSelected && <nav
                className="right-controls"
                aria-label="Environment effects"
                style={{ '--right-panel-width': `${rightPanelWidth}px` }}
            >
                <span
                    className="right-controls-resize-handle"
                    role="separator"
                    aria-label="Resize effects panel"
                    onMouseDown={(event) => {
                        if (event.button !== 0) return;
                        event.preventDefault();
                        isResizingRightPanel.current = true;
                        document.body.style.cursor = 'ew-resize';
                    }}
                />
                <div className="panel-header">
                    <h1>VFX MODES</h1>
                    <span className="badge">Visual Effects</span>
                </div>
                <div className="explosion-buttons">
                    {[...rightButtons]
                        .sort((first, second) => (
                            Number(!getButtonType(first)) - Number(!getButtonType(second))
                        ))
                        .map((button) => {
                            const buttonType = getButtonType(button);
                            const isActive = buttonType && currentType === buttonType;

                            return (
                                <button
                                    key={button.name}
                                    disabled={!buttonType}
                                    aria-pressed={Boolean(isActive)}
                                    data-type={buttonType}
                                    className={`vfx-btn ${isActive ? 'active' : ''}`}
                                    onClick={() => {
                                        if (!buttonType) return;
                                        setCurrentType(buttonType);
                                    }}
                                >
                                    <span style={{ fontSize: '20px', width: '28px', textAlign: 'center' }}>
                                        {button.icon}
                                    </span>
                                    <div style={{ flex: 1, textAlign: 'left' }}>
                                        <div style={{ fontWeight: 600, fontSize: '13px' }}>{button.name}</div>
                                        <div style={{ fontSize: '10px', opacity: 0.45 }}>
                                            {buttonType ? button.desc : 'Coming soon'}
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                </div>
            </nav>}

        </div>
    );
}
