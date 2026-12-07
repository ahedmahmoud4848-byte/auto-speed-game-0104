import React, { useEffect, useRef, useState } from 'react';
import { Camera, Upload, RotateCcw, X, Move, Image as ImageIcon } from 'lucide-react';
import { Product } from '../types/store';

interface QuickPreviewModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
}

export const QuickPreviewModal: React.FC<QuickPreviewModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [mode, setMode] = useState<'studio' | 'upload' | 'camera'>('studio');
  const [uploadedBg, setUploadedBg] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const [opacity, setOpacity] = useState(0.95);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const dragOriginRef = useRef<{ startX: number; startY: number; origX: number; origY: number }>({
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    if (!product) {
      stopCamera();
      return;
    }
    setPos({ x: 0, y: 0 });
    setScale(1);
    setOpacity(0.95);
    setCameraError(null);
    return () => stopCamera();
  }, [product]);

  const startCamera = async () => {
    setCameraError(null);
    setMode('camera');
    stopCamera();
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('المتصفح الحالي لا يدعم الوصول إلى الكاميرا. يمكنك رفع صورة بدلاً من ذلك.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraError('تعذر تشغيل الكاميرا. تأكد من منح الإذن أو استخدم خيار رفع صورة.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopCamera();
    const url = URL.createObjectURL(file);
    setUploadedBg(url);
    setMode('upload');
    setCameraError(null);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragOriginRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setPos({
      x: dragOriginRef.current.origX + (e.clientX - dragOriginRef.current.startX),
      y: dragOriginRef.current.origY + (e.clientY - dragOriginRef.current.startY),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  if (!product) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-3 sm:p-5"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#FAF9F6] border border-[#0B2822]/15 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-[#0B2822] text-[#FAF9F6] px-5 py-3.5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-[#E2C078]">استوديو المعاينة الافتراضية</p>
            <h2 id="preview-title" className="font-display text-lg font-bold truncate">
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            aria-label="إغلاق المعاينة"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#FAF9F6]/80 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Source Switcher */}
        <div className="px-5 py-3 border-b border-[#0B2822]/10 bg-white flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={startCamera}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              mode === 'camera'
                ? 'bg-[#0B2822] text-[#FAF9F6]'
                : 'bg-[#FAF9F6] border border-[#0B2822]/15 text-[#0B2822] hover:bg-[#0B2822]/5'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>استخدام الكاميرا</span>
          </button>

          <label
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              mode === 'upload'
                ? 'bg-[#0B2822] text-[#FAF9F6]'
                : 'bg-[#FAF9F6] border border-[#0B2822]/15 text-[#0B2822] hover:bg-[#0B2822]/5'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>رفع صورة من جهازك</span>
            <input type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
          </label>

          <button
            type="button"
            onClick={() => {
              stopCamera();
              setCameraError(null);
              setMode('studio');
            }}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              mode === 'studio'
                ? 'bg-[#0B2822] text-[#FAF9F6]'
                : 'bg-[#FAF9F6] border border-[#0B2822]/15 text-[#0B2822] hover:bg-[#0B2822]/5'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>خلفية مجلس افتراضية</span>
          </button>
        </div>

        {/* Interactive Overlay Stage */}
        <div className="relative flex-1 min-h-[290px] sm:min-h-[340px] bg-[#EAE6DC] overflow-hidden select-none touch-none flex items-center justify-center">
          {/* Background Layer */}
          {mode === 'camera' && !cameraError && (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}

          {mode === 'upload' && uploadedBg && (
            <img
              src={uploadedBg}
              alt="خلفية المعاينة المرفوعة"
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}

          {(mode === 'studio' || cameraError) && (
            <div className="absolute inset-0 bg-gradient-to-b from-[#EAE5DA] via-[#DFD8C8] to-[#C8BEA8] flex flex-col justify-end">
              {/* Architectural shelf / console surface for realistic placement */}
              <div className="h-[32%] bg-gradient-to-b from-[#D5CCB8] to-[#BBAE95] border-t border-white/50 shadow-inner" />
            </div>
          )}

          {cameraError && (
            <div className="absolute top-3 inset-x-3 z-20 rounded-xl bg-[#0B2822]/90 text-[#FAF9F6] px-4 py-2.5 text-xs text-center">
              {cameraError}
            </div>
          )}

          {/* Draggable / Resizable Product Cutout */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{
              transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`,
              opacity,
            }}
            className={`relative z-10 w-44 sm:w-52 aspect-[4/3] rounded-xl overflow-hidden shadow-2xl border-2 border-white/80 cursor-grab ${
              dragging ? 'cursor-grabbing ring-2 ring-[#E2C078]' : ''
            }`}
          >
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              draggable={false}
              className="w-full h-full object-cover pointer-events-none"
            />
          </div>

          <div className="absolute bottom-3 right-3 z-20 bg-black/55 backdrop-blur-xs text-white text-[11px] px-2.5 py-1 rounded-md inline-flex items-center gap-1.5 pointer-events-none">
            <Move className="w-3 h-3 text-[#E2C078]" />
            <span>اسحب المنتج لتغيير موضعه</span>
          </div>
        </div>

        {/* Controls Footer */}
        <div className="p-4 sm:p-5 bg-white border-t border-[#0B2822]/10 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-xs font-medium text-[#31423D]">
              <div className="flex justify-between mb-1.5">
                <span>الحجم</span>
                <span className="tabular-nums text-[#0B2822] font-semibold">
                  {Math.round(scale * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={1.8}
                step={0.05}
                value={scale}
                onChange={(e) => setScale(parseFloat(e.target.value))}
                className="w-full accent-[#0B2822]"
              />
            </label>

            <label className="block text-xs font-medium text-[#31423D]">
              <div className="flex justify-between mb-1.5">
                <span>الشفافية والدمج</span>
                <span className="tabular-nums text-[#0B2822] font-semibold">
                  {Math.round(opacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.4}
                max={1}
                step={0.05}
                value={opacity}
                onChange={(e) => setOpacity(parseFloat(e.target.value))}
                className="w-full accent-[#0B2822]"
              />
            </label>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setPos({ x: 0, y: 0 });
                setScale(1);
                setOpacity(0.95);
              }}
              className="min-h-[44px] px-4 rounded-xl border border-[#0B2822]/15 text-xs font-medium text-[#0B2822] hover:bg-[#0B2822]/5 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة ضبط</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onAddToCart(product);
                stopCamera();
                onClose();
              }}
              className="flex-1 min-h-[44px] rounded-xl bg-[#0B2822] text-[#FAF9F6] text-xs sm:text-sm font-semibold hover:bg-[#133A31] transition-colors cursor-pointer"
            >
              إضافة للحقيبة —{' '}
              <span className="tabular-nums">
                {product.price} {product.currency}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
