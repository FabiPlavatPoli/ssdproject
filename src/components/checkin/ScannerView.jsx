import Icon from '../Icon'

const corner = 'absolute w-8 h-8 transition-colors duration-300'

const FLASH_COLOR = {
  admitted: 'border-emerald-400',
  override: 'border-emerald-400',
  duplicate: 'border-amber-400',
  cancelled: 'border-rose-500',
  notfound: 'border-rose-500',
}

export default function ScannerView({ scanner, paused, flash, audioOn, onToggleAudio, onStart }) {
  const { videoRef, status, error, stop } = scanner
  const active = status === 'active'
  const frame = FLASH_COLOR[flash] ?? (active ? 'border-white/90' : 'border-white/25')

  return (
    <div className="relative rounded-2xl overflow-hidden aspect-[4/3] sm:aspect-[16/10] bg-slate-900">
      {/* Live video (always mounted so the ref exists before start) */}
      <video
        ref={videoRef}
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${active ? 'opacity-100' : 'opacity-0'}`}
        playsInline
        muted
      />

      {/* Idle backdrop: soft gradient + faint grid, no photo */}
      {!active && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#85145a_0%,#1f1a1c_72%)]">
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
        </div>
      )}

      {/* Top-right controls */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
        {active && (
          <button
            type="button"
            onClick={stop}
            aria-label="Turn camera off"
            className="w-8 h-8 rounded-lg bg-black/40 hover:bg-black/60 text-white backdrop-blur-md flex items-center justify-center"
          >
            <Icon name="videocam_off" className="text-[18px]" />
          </button>
        )}
        <button
          type="button"
          onClick={onToggleAudio}
          aria-label={audioOn ? 'Mute scan sounds' : 'Unmute scan sounds'}
          className="w-8 h-8 rounded-lg bg-black/40 hover:bg-black/60 text-white backdrop-blur-md flex items-center justify-center"
        >
          <Icon name={audioOn ? 'volume_up' : 'volume_off'} className="text-[18px]" />
        </button>
      </div>

      {active && (
        <span className="absolute top-3 left-3 z-10 flex items-center gap-1.5 px-2 py-1 rounded-full bg-black/40 backdrop-blur-md text-white text-[11px] font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
          Live
        </span>
      )}

      {/* Viewfinder */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div key={flash ?? 'none'} className={`relative w-44 h-44 sm:w-52 sm:h-52 flex items-center justify-center ${flash ? 'animate-pop' : ''}`}>
          <div className={`${corner} ${frame} top-0 left-0 border-t-[3px] border-l-[3px] rounded-tl-xl`} />
          <div className={`${corner} ${frame} top-0 right-0 border-t-[3px] border-r-[3px] rounded-tr-xl`} />
          <div className={`${corner} ${frame} bottom-0 left-0 border-b-[3px] border-l-[3px] rounded-bl-xl`} />
          <div className={`${corner} ${frame} bottom-0 right-0 border-b-[3px] border-r-[3px] rounded-br-xl`} />

          {active && !paused && (
            <div className="absolute left-3 right-3 h-0.5 bg-white/80 shadow-[0_0_14px_3px_rgba(255,255,255,0.45)] animate-scan-line" />
          )}

          {!active && (
            <div className="flex flex-col items-center gap-4">
              <Icon name="qr_code_2" className="text-[64px] text-white/15" />
              <button
                type="button"
                onClick={onStart}
                disabled={status === 'starting'}
                className="h-9 px-4 rounded-full bg-white text-slate-900 text-[13px] font-semibold hover:bg-white/90 flex items-center gap-1.5 shadow-lg disabled:opacity-70"
              >
                <Icon name="photo_camera" className="text-[18px]" />
                {status === 'starting' ? 'Starting…' : 'Start scanning'}
              </button>
            </div>
          )}
        </div>
        {active && (
          <p key={paused ? 'p' : 's'} className="mt-4 text-white/80 text-[12px] animate-fade-in">
            {paused ? 'Press Next to scan again' : 'Point the camera at a ticket QR code'}
          </p>
        )}
      </div>

      {status === 'error' && (
        <div className="absolute bottom-3 left-3 right-3 z-10 px-3 py-2 rounded-lg bg-rose-50 text-rose-700 text-[12px] flex items-center gap-2 animate-fade-in">
          <Icon name="error" className="text-[16px]" />
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}
