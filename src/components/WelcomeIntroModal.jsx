import React, { useEffect, useRef, useState } from "react";

const INTRO_VIDEO_SRC = "";
const INTRO_POSTER_SRC = "";
const INTRO_SEEN_KEY = "template_intro_seen_v1";

export default function WelcomeIntroModal({
  isOpen = true,
  onClose = () => {},
  onStartOrder = () => {},
  onStartMenu = () => {},
  onSelectCatering = () => {},
  onContactMarketing = () => {},
}) {
  const videoRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);
  const [videoError, setVideoError] = useState(!INTRO_VIDEO_SRC);
  const [isDismissed, setIsDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(INTRO_SEEN_KEY) === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (isOpen && !isDismissed) {
      setVideoError(!INTRO_VIDEO_SRC);
    }
  }, [isOpen, isDismissed]);

  useEffect(() => {
    if (!isOpen || isDismissed || !videoRef.current || videoError) return;
    const el = videoRef.current;
    try {
      el.currentTime = 0;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    } catch {
      // تجاهل خطأ التشغيل التلقائي على الجوال
    }
  }, [isOpen, isDismissed, videoError]);

  if (!isOpen || isDismissed) return null;

  const markSeen = () => {
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      // تجاهل
    }
  };

  const handleEnterApp = (actionFn) => {
    if (videoRef.current) {
      try {
        videoRef.current.pause();
      } catch {
        // تجاهل
      }
    }
    markSeen();
    setIsDismissed(true);
    if (typeof actionFn === "function") {
      actionFn();
    } else {
      onStartOrder();
      onStartMenu();
    }
    onClose();
  };

  const handleToggleMute = (e) => {
    e.stopPropagation();
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
      if (!nextMuted) {
        videoRef.current.play().catch(() => {});
      }
    }
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-[9999] h-dvh w-screen overflow-hidden bg-slate-50 text-slate-900"
    >
      {!videoError && INTRO_VIDEO_SRC ? (
        <video
          ref={videoRef}
          src={INTRO_VIDEO_SRC}
          poster={INTRO_POSTER_SRC || undefined}
          muted={isMuted}
          playsInline
          autoPlay
          preload="metadata"
          onEnded={() => handleEnterApp(onStartOrder)}
          onError={() => setVideoError(true)}
          className="h-full w-full object-contain bg-white"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-slate-50 px-6 text-center">
          <p className="text-lg font-bold text-slate-900">
            أهلاً بك
          </p>
          <p className="text-sm text-slate-600">
            ابدأ تصفح التطبيق الآن.
          </p>
          <button
            type="button"
            onClick={() => handleEnterApp(onStartMenu)}
            className="mt-2 rounded-2xl bg-slate-900 px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-slate-800"
          >
            الدخول إلى التطبيق
          </button>
        </div>
      )}

      {/* طبقة تدرج علوي خفيفة لوضوح العنوان وزر الصوت */}
      <div className="pointer-events-none fixed top-0 right-0 left-0 z-10 h-20 bg-gradient-to-b from-white/90 to-transparent" />

      <div className="fixed top-0 right-0 left-0 z-20 flex items-center justify-between px-4 py-4">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-900" />
          <span className="text-sm font-bold tracking-wide text-slate-900">
            مرحباً بك
          </span>
        </div>

        {!videoError && INTRO_VIDEO_SRC && (
          <button
            type="button"
            onClick={handleToggleMute}
            className="rounded-full border border-slate-300 bg-white/90 px-3.5 py-1.5 text-xs font-medium text-slate-800 shadow-sm transition hover:bg-slate-100"
          >
            {isMuted ? "تشغيل الصوت 🔇" : "كتم الصوت 🔊"}
          </button>
        )}
      </div>

      {/* طبقة تدرج سفلي وزر دخول فوري للتطبيق */}
      {!videoError && INTRO_VIDEO_SRC && (
        <>
          <div className="pointer-events-none fixed right-0 bottom-0 left-0 z-10 h-28 bg-gradient-to-t from-white/95 to-transparent" />
          <div className="fixed right-0 bottom-0 left-0 z-20 px-4 pb-6 space-y-2">
            <button
              type="button"
              onClick={() => handleEnterApp(onStartMenu)}
              className="mx-auto block w-full max-w-md rounded-2xl bg-slate-900 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.99]"
            >
              الدخول إلى التطبيق
            </button>
            <div className="mx-auto flex max-w-md gap-2">
              <button
                type="button"
                onClick={() => handleEnterApp(onSelectCatering)}
                className="flex-1 rounded-xl border border-slate-300 bg-white/90 py-2 text-xs font-bold text-slate-800"
              >
                الباقات
              </button>
              <button
                type="button"
                onClick={onContactMarketing}
                className="flex-1 rounded-xl border border-slate-300 bg-white/90 py-2 text-xs font-bold text-slate-700"
              >
                تواصل معنا
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
