import { LiveProvider, LivePreview as ReactLivePreview, LiveError } from 'react-live';

export type Viewport = 'mobile' | 'tablet' | 'desktop';

const VIEWPORTS: { id: Viewport; label: string; maxWidth?: string }[] = [
  { id: 'mobile',  label: '모바일',   maxWidth: '375px' },
  { id: 'tablet',  label: '태블릿',   maxWidth: '768px' },
  { id: 'desktop', label: '데스크탑' },
];

interface LivePreviewProps {
  code: string;
  viewport: Viewport;
  onViewportChange: (v: Viewport) => void;
}

export function LivePreview({ code, viewport, onViewportChange }: LivePreviewProps) {
  const maxWidth = VIEWPORTS.find((v) => v.id === viewport)?.maxWidth;

  return (
    <div className="preview-panel">
      <div className="panel-header">
        <h3>미리보기</h3>
        <div className="viewport-controls">
          {VIEWPORTS.map(({ id, label }) => (
            <button
              key={id}
              className={`btn-viewport ${viewport === id ? 'btn-viewport--active' : ''}`}
              onClick={() => onViewportChange(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="preview-content">
        <div
          className="preview-stage"
          style={maxWidth ? { maxWidth, marginInline: 'auto' } : undefined}
        >
          <LiveProvider code={code} noInline>
            <div className="preview-render">
              <ReactLivePreview />
            </div>
            <LiveError className="preview-error" />
          </LiveProvider>
        </div>
      </div>
    </div>
  );
}
