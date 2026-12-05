import React, { useEffect, useRef, useState } from 'react';
import { Check, Eraser, Move, RotateCcw, X, ZoomIn } from 'lucide-react';
import {
  drawAvatarToCanvas,
  exportCroppedAvatarDataUrl,
  loadAvatarImage,
} from '../lib/avatarUpload';

interface AvatarCropModalProps {
  file: File;
  onCancel: () => void;
  onConfirm: (dataUrl: string) => Promise<void>;
}

const PREVIEW_SIZE = 240;

export const AvatarCropModal: React.FC<AvatarCropModalProps> = ({
  file,
  onCancel,
  onConfirm,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [zoom, setZoom] = useState(1.15);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [removeWhiteBg, setRemoveWhiteBg] = useState(true);
  const [whiteThreshold, setWhiteThreshold] = useState(232);
  const [saving, setSaving] = useState(false);

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  useEffect(() => {
    let cleanupFn: (() => void) | null = null;
    let cancelled = false;

    loadAvatarImage(file)
      .then(({ img, cleanup }) => {
        if (cancelled) {
          cleanup();
          return;
        }
        cleanupFn = cleanup;
        setLoadedImg(img);
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Ошибка загрузки файла');
        }
      });

    return () => {
      cancelled = true;
      if (cleanupFn) cleanupFn();
    };
  }, [file]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !loadedImg) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawAvatarToCanvas(ctx, loadedImg, PREVIEW_SIZE, {
      zoom,
      offsetX,
      offsetY,
      removeWhiteBg,
      whiteThreshold,
    });
  }, [loadedImg, zoom, offsetX, offsetY, removeWhiteBg, whiteThreshold]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offsetX,
      origY: offsetY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const dx = (e.clientX - dragRef.current.startX) / 110;
    const dy = (e.clientY - dragRef.current.startY) / 110;
    setOffsetX(Math.max(-1, Math.min(1, dragRef.current.origX + dx)));
    setOffsetY(Math.max(-1, Math.min(1, dragRef.current.origY + dy)));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleApply = async () => {
    if (!loadedImg) return;
    setSaving(true);
    setLoadError(null);
    try {
      const dataUrl = exportCroppedAvatarDataUrl(loadedImg, {
        zoom,
        offsetX,
        offsetY,
        removeWhiteBg,
        whiteThreshold,
      });
      await onConfirm(dataUrl);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Не удалось сохранить аватар');
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md se-card rounded-3xl p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-bold">Кадрирование аватара</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Перетащите фото и настройте масштаб — белый фон можно убрать автоматически.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {loadError && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-500">
            {loadError}
          </div>
        )}

        <div className="flex flex-col items-center gap-3">
          <div
            className="relative rounded-full overflow-hidden border-2 border-zinc-400/40 shadow-lg select-none"
            style={{
              width: PREVIEW_SIZE,
              height: PREVIEW_SIZE,
              backgroundImage:
                'linear-gradient(45deg, #1f1f26 25%, transparent 25%), linear-gradient(-45deg, #1f1f26 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1f1f26 75%), linear-gradient(-45deg, transparent 75%, #1f1f26 75%)',
              backgroundSize: '18px 18px',
              backgroundPosition: '0 0, 0 9px, 9px -9px, -9px 0px',
              backgroundColor: '#141418',
            }}
          >
            <canvas
              ref={canvasRef}
              width={PREVIEW_SIZE}
              height={PREVIEW_SIZE}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
            />
          </div>
          <div className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
            <Move className="w-3.5 h-3.5" />
            <span>Двигайте изображение мышкой или пальцем</span>
          </div>
        </div>

        <div className="space-y-3">
          <label className="block space-y-1.5">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="inline-flex items-center gap-1.5">
                <ZoomIn className="w-3.5 h-3.5" />
                <span>Масштаб (приближение)</span>
              </span>
              <span className="font-mono-num">{zoom.toFixed(2)}×</span>
            </div>
            <input
              type="range"
              min={1}
              max={3.5}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              className="w-full accent-sky-500 cursor-pointer"
            />
          </label>

          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 text-xs font-medium">
              <Eraser className="w-3.5 h-3.5 opacity-80" />
              <span>Убрать белый фон по краям</span>
            </div>
            <button
              type="button"
              onClick={() => setRemoveWhiteBg((v) => !v)}
              className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                removeWhiteBg ? 'bg-emerald-500' : 'bg-zinc-300 dark:bg-zinc-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  removeWhiteBg ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {removeWhiteBg && (
            <label className="block space-y-1">
              <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                <span>Чувствительность удаления белого фона</span>
                <span className="font-mono-num">{whiteThreshold}</span>
              </div>
              <input
                type="range"
                min={195}
                max={248}
                step={1}
                value={whiteThreshold}
                onChange={(e) => setWhiteThreshold(parseInt(e.target.value, 10))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </label>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-2">
          <button
            type="button"
            onClick={() => {
              setZoom(1.15);
              setOffsetX(0);
              setOffsetY(0);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs hover:bg-zinc-500/10 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Сбросить</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 px-3.5 py-2 text-xs hover:bg-zinc-500/10 cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="button"
              disabled={!loadedImg || saving}
              onClick={handleApply}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold se-accent-btn disabled:opacity-50 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{saving ? 'Сохранение...' : 'Сохранить аватар'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
