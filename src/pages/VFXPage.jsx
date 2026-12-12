export default function VFXPage() {
  return (
    <main className="page-switch vfx-screen" aria-label="Visual effects">
      <header>
        <div className="eyebrow"><span>VISUAL EFFECTS</span></div>
      </header>
      <iframe
        className="vfx-lab-frame"
        src={`${import.meta.env.BASE_URL}vfx-lab/`}
        title="Interactive VFX lab — particles and water"
        allow="fullscreen"
        allowFullScreen
      />
    </main>
  );
}
