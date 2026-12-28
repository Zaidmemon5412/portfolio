import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, ExternalLink, FileText, Maximize2, Minimize2 } from 'lucide-react';
import { CONTACT_INFO } from '../../data/certificates';
import { useGameState } from '../../hooks/useGameState';
import { useCursor } from '../../hooks/useCursor';

export default function ResumeModal({ isOpen, onClose }) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { viewMode, playSfx } = useGameState();
  const { setCursor, resetCursor } = useCursor();
  const isEditorial = viewMode === 'editorial';

  const prevIsOpenRef = useRef(false);
  const onCloseRef = useRef(onClose);
  const playSfxRef = useRef(playSfx);
  onCloseRef.current = onClose;
  playSfxRef.current = playSfx;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        playSfxRef.current?.('modal_close');
        onCloseRef.current?.();
      }
    };

    if (isOpen) {
      if (!prevIsOpenRef.current) {
        playSfxRef.current?.('modal_open');
      }
      document.body.style.overflow = 'hidden';
      window.__lenis?.stop();
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
      window.__lenis?.start();
      setIsFullscreen(false);
    }

    prevIsOpenRef.current = Boolean(isOpen);

    return () => {
      document.body.style.overflow = '';
      window.__lenis?.start();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const resumePdfPath = CONTACT_INFO.resumePath || '/resume.pdf?v=3';
  const resumeDownloadName = CONTACT_INFO.resumeFileName || 'Zaid_Memon_Resume.pdf';

  const handleClose = () => {
    resetCursor?.();
    playSfx?.('modal_close');
    onClose?.();
  };

  const toggleFullscreen = () => {
    playSfx?.('select');
    setIsFullscreen((prev) => !prev);
  };

  const pointerEnter = () => {
    if (isEditorial) setCursor?.('pointer');
  };

  const pointerLeave = () => {
    if (isEditorial) resetCursor?.();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className={`fixed inset-0 z-[120] flex items-center justify-center select-none ${
            isFullscreen ? 'p-1 sm:p-2' : 'p-2.5 sm:p-4 md:p-6'
          }`}
        >
          {/* Full Screen Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className={`fixed inset-0 cursor-pointer ${
              isEditorial
                ? 'bg-[#111111]/80 backdrop-blur-md'
                : 'bg-black/90 backdrop-blur-xl'
            }`}
          />

          {/* Modal Box — Swiss Editorial Theme in Classic Mode, Vice City HUD Theme in GTA Mode */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 18 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className={`relative shadow-2xl overflow-hidden flex flex-col z-10 transition-all duration-300 ${
              isEditorial
                ? 'bg-[#F5F5F3] border border-[#E2E2DE] rounded-2xl sm:rounded-3xl text-[#111111]'
                : 'bg-[#0c0d12] border border-white/20 rounded text-white shadow-[0_0_50px_rgba(0,0,0,0.9)]'
            } ${
              isFullscreen
                ? 'w-full max-w-[98vw] h-[97vh]'
                : 'w-full max-w-5xl h-[88vh] sm:h-[90vh]'
            }`}
          >
            {/* Header */}
            <div
              className={`px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-3 flex-shrink-0 border-b ${
                isEditorial
                  ? 'bg-[#F5F5F3]/95 backdrop-blur-md border-[#E2E2DE]'
                  : 'bg-black/70 border-white/10'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 border ${
                    isEditorial
                      ? 'bg-[#FFFFFF] border-[#E2E2DE] text-[#111111]'
                      : 'bg-[#00F0FF]/15 border-[#00F0FF]/35 text-[#00F0FF] rounded'
                  }`}
                >
                  <FileText size={16} />
                </div>
                <div className="min-w-0">
                  <h3
                    className={`text-xs sm:text-base font-bold uppercase truncate ${
                      isEditorial
                        ? 'font-heading font-black text-[#111111] tracking-tight'
                        : 'font-gta text-lg sm:text-xl text-white tracking-wider'
                    }`}
                  >
                    ZAID MEMON — RESUME / CV
                  </h3>
                  <p
                    className={`font-mono text-[10px] sm:text-xs truncate hidden xs:block ${
                      isEditorial ? 'text-[#666666]' : 'text-[#94A3B8]'
                    }`}
                  >
                    B.Tech CSE (8.94 CGPA) • Full-Stack Developer • React, Python, Django, PostgreSQL
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                {/* Download PDF */}
                <a
                  href={resumePdfPath}
                  download={resumeDownloadName}
                  onClick={() => playSfx?.('select')}
                  onMouseEnter={pointerEnter}
                  onMouseLeave={pointerLeave}
                  className={`inline-flex items-center gap-1.5 font-mono text-xs transition-colors cursor-pointer ${
                    isEditorial
                      ? 'px-3.5 sm:px-4 py-2 rounded-full bg-[#111111] hover:bg-[#242424] text-[#F5F5F3] font-medium shadow-xs'
                      : 'px-2.5 sm:px-3 py-1.5 rounded-xs bg-[#00E676] hover:bg-[#00C853] text-black font-bold shadow-sm'
                  }`}
                  title="Download PDF"
                >
                  <Download size={13} />
                  <span className="hidden sm:inline">
                    {isEditorial ? 'Download PDF' : 'DOWNLOAD PDF'}
                  </span>
                </a>

                {/* Open in New Tab */}
                <a
                  href={resumePdfPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playSfx?.('select')}
                  onMouseEnter={pointerEnter}
                  onMouseLeave={pointerLeave}
                  className={`inline-flex items-center gap-1.5 font-mono text-xs transition-colors cursor-pointer ${
                    isEditorial
                      ? 'p-2 sm:px-3.5 sm:py-2 rounded-full bg-[#FFFFFF] hover:bg-[#E5E5E2] text-[#111111] border border-[#DEDEDA]'
                      : 'p-1.5 sm:px-2.5 sm:py-1.5 rounded-xs bg-white/5 hover:bg-white/15 text-white/85 hover:text-white border border-white/10'
                  }`}
                  title="Open PDF in new tab"
                >
                  <ExternalLink size={13} />
                  <span className="hidden md:inline text-[11px]">
                    {isEditorial ? 'Open in Tab' : 'OPEN IN TAB'}
                  </span>
                </a>

                {/* Fullscreen Toggle */}
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  onMouseEnter={pointerEnter}
                  onMouseLeave={pointerLeave}
                  className={`p-2 transition-colors cursor-pointer ${
                    isEditorial
                      ? 'rounded-full hover:bg-[#E2E2DE] text-[#555555] hover:text-[#111111]'
                      : 'rounded-xs bg-white/5 hover:bg-white/15 text-[#94A3B8] hover:text-white'
                  }`}
                  title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                  aria-label="Toggle Fullscreen"
                >
                  {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                </button>

                {/* Close Button */}
                <button
                  type="button"
                  onClick={handleClose}
                  onMouseEnter={pointerEnter}
                  onMouseLeave={pointerLeave}
                  className={`p-2 transition-colors cursor-pointer ${
                    isEditorial
                      ? 'rounded-full hover:bg-[#E2E2DE] text-[#111111]'
                      : 'rounded-xs bg-white/10 hover:bg-[#FF007F] text-white border border-white/15 hover:border-[#FF007F] ml-0.5'
                  }`}
                  title="Close Resume (Esc)"
                  aria-label="Close Resume Modal"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Embedded PDF Viewer Container */}
            <div
              className={`relative flex-1 w-full min-h-0 flex flex-col ${
                isEditorial ? 'bg-[#E5E5E2]' : 'bg-[#08090D]'
              }`}
            >
              <iframe
                src={resumePdfPath}
                title="Zaid Memon Resume"
                className="w-full h-full border-none flex-1 block bg-white"
              />
            </div>

            {/* Footer Bar */}
            <div
              className={`px-4 sm:px-6 py-2.5 border-t flex flex-wrap items-center justify-between gap-2 text-xs font-mono flex-shrink-0 ${
                isEditorial
                  ? 'border-[#E2E2DE] bg-[#F5F5F3] text-[#666666]'
                  : 'border-white/10 bg-black/70 text-[#94A3B8]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className={`text-[11px] ${isEditorial ? 'text-[#111111] font-medium' : 'text-white/80'}`}>
                  {resumeDownloadName}
                </span>
                <span className="hidden sm:inline opacity-40">•</span>
                <span className="hidden sm:inline text-[11px]">
                  B.Tech Computer Science &amp; Engineering
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <a
                  href={resumePdfPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={pointerEnter}
                  onMouseLeave={pointerLeave}
                  className={`text-[11px] hover:underline ${
                    isEditorial ? 'text-[#111111] font-medium' : 'text-[#00F0FF]'
                  }`}
                >
                  Direct PDF Link ↗
                </a>
                <span className="opacity-40">•</span>
                <span className={`text-[11px] ${isEditorial ? 'text-[#666666]' : 'text-white/60'}`}>
                  L.J. University, Ahmedabad
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
