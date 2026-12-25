import { IconFullscreen } from './Icons.tsx';

export default function FullscreenButton() {
  if (!document.fullscreenEnabled) return null;
  const toggle = () => {
    const change = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    change.catch(() => undefined);
  };
  return (
    <button type="button" className="round-button" onClick={toggle} title="Vollbild" aria-label="Vollbild">
      <IconFullscreen />
    </button>
  );
}
