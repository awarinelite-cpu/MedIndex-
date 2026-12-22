import React, { useRef, useState } from 'react';
import { ImageIcon, ClipboardList, Info, Loader2, Trash2, Upload, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { uploadClipboardImageToImgChest, uploadImageToImgChest } from '../utils/generateDrugImage';
import PasteZone from './PasteZone';
import GoogleIcon from './icons/GoogleIcon';
import { imagesFromPasteEvent, imagesFromClipboardApi, ONE_PICTURE_NOTE } from '../utils/clipboardImages';
import { addConditionImageUrls, deleteConditionImage } from '../hooks/useConditionClinicalInfo';

// Fades the picture's top, bottom and side edges into the page background.
export const BLEND_MASK = {
  WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, #000 7%, #000 70%, transparent 100%), linear-gradient(to right, transparent 0%, #000 13%, #000 87%, transparent 100%)',
  maskImage: 'linear-gradient(to bottom, transparent 0%, #000 7%, #000 70%, transparent 100%), linear-gradient(to right, transparent 0%, #000 13%, #000 87%, transparent 100%)',
  WebkitMaskComposite: 'source-in',
  maskComposite: 'intersect',
};

// Google Images search for the best picture of a condition: large images, medical
// illustration style (clear diagram / anatomy view that works as a hero picture).
export function googleConditionImageUrl(label) {
  const q = `${label} medical illustration diagram`;
  return `https://www.google.com/search?tbm=isch&tbs=isz:l&q=${encodeURIComponent(q)}`;
}

/* ── Condition picture gallery (swipe to view more than one picture) ───── */
function ConditionImageGallery({ images, altBase, fullWidth = false, framed = false }) {
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollToIndex = (i) => {
    const el = trackRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(i, images.length - 1));
    el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
    setActiveIndex(clamped);
  };

  const handleScroll = (e) => {
    const el = e.currentTarget;
    if (!el.clientWidth) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== activeIndex) setActiveIndex(i);
  };

  // framed: gradient border + soft shadow + rounded corners around the picture.
  const frame = (node) => (framed
    ? <div className="cp-pic-frame"><div className="cp-pic-frame-inner">{node}</div></div>
    : node);

  if (images.length <= 1) {
    const img = images[0];
    if (img && framed) {
      return frame(<img src={img.url} alt={altBase} className="block w-full" />);
    }
    return img ? (
      <img
        src={img.url}
        alt={altBase}
        className={fullWidth ? 'block w-full' : 'w-full max-w-sm mx-auto rounded-lg border border-drug-border'}
      />
    ) : null;
  }

  return (
    <div className={fullWidth ? 'relative' : 'relative max-w-sm mx-auto'}>
      {frame(
      <div
        ref={trackRef}
        onScroll={handleScroll}
        data-swipe-gallery="true"
        // Same as the drug gallery: swiping a picture must never also be
        // read as a page/tab swipe.
        onTouchStart={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
        className={`flex overflow-x-auto snap-x snap-mandatory scroll-smooth ${fullWidth ? '' : 'rounded-lg border border-drug-border'}`}
        style={{ scrollbarWidth: 'none', touchAction: 'pan-x pan-y' }}
      >
        {images.map((img, i) => (
          <img
            key={img.url + i}
            src={img.url}
            alt={`${altBase} (${i + 1} of ${images.length})`}
            className="w-full flex-shrink-0 snap-center object-contain bg-white"
            draggable={false}
          />
        ))}
      </div>
      )}

      {activeIndex > 0 && (
        <button
          onClick={() => scrollToIndex(activeIndex - 1)}
          aria-label="Previous picture"
          className="hidden sm:flex items-center justify-center absolute left-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 border border-drug-border shadow hover:bg-white"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      )}
      {activeIndex < images.length - 1 && (
        <button
          onClick={() => scrollToIndex(activeIndex + 1)}
          aria-label="Next picture"
          className="hidden sm:flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 border border-drug-border shadow hover:bg-white"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      )}

      <div className="flex items-center justify-center gap-1.5 mt-2">
        {images.map((_, i) => (
          <button
            key={i}
            onClick={() => scrollToIndex(i)}
            aria-label={`Go to picture ${i + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${i === activeIndex ? 'w-5 bg-gradient-to-r from-violet-500 to-sky-500' : 'w-1.5 bg-drug-border'}`}
          />
        ))}
      </div>
      <p className="text-[11px] text-drug-muted text-center mt-1">
        Swipe to see more — {activeIndex + 1} of {images.length}
      </p>
    </div>
  );
}

/* ── Pictures for a condition ─────────────────────────────────────────────
   Everyone sees the pictures once they exist. Admins can add more by pasting
   an image from the clipboard (Ctrl+V / long-press paste on the panel, or the
   "Paste from Clipboard" button) — there is deliberately no file picker and
   no link field. Pasted images are re-hosted on ImgChest via the same
   /api/imgchest-upload proxy the drug pictures use. */
export default function ConditionImagesPanel({ condition, images, onAddUrls, onDeleteImage, hero = false, blend = false, framed = false }) {
  // hero: picture runs edge to edge with no "Images" label bar (used on the system page).
  // onAddUrls(urls, existing) / onDeleteImage(index, existing) let other owners (e.g. a body system) reuse this panel.
  const { isAdmin } = useAuth();
  const list = Array.isArray(images) ? images : [];
  const [pasteState, setPasteState] = useState('idle'); // idle | uploading | error
  const [error, setError] = useState('');
  const [progress, setProgress] = useState('');
  const [notice, setNotice] = useState('');
  const [toolsOpen, setToolsOpen] = useState(false); // hero: admin tools stay folded behind a small + button

  // Nothing to show a regular user, and nothing to do for them.
  if (!isAdmin && list.length === 0) return null;

  // Uploads a batch one by one, then saves every successful picture in a
  // single write so nothing overwrites anything. Failures are reported.
  const uploadMany = async (items, uploadOne) => {
    setPasteState('uploading');
    setError('');
    setNotice('');
    const urls = [];
    let failed = 0;
    let lastErr = '';
    for (let i = 0; i < items.length; i++) {
      setProgress(items.length > 1 ? `Uploading ${i + 1} of ${items.length}…` : '');
      try {
        urls.push(await uploadOne(items[i]));
      } catch (e) {
        failed += 1;
        lastErr = e.message || 'Upload failed.';
      }
    }
    setProgress('');
    try {
      if (urls.length > 0) {
        if (onAddUrls) await onAddUrls(urls, list);
        else await addConditionImageUrls({ conditionId: condition.id, urls, existingImages: list });
      }
      // The live listener pushes the new pictures in automatically.
      if (failed > 0) {
        setError(`${urls.length} of ${items.length} pictures added. ${failed} failed: ${lastErr}`);
        setPasteState(urls.length > 0 ? 'idle' : 'error');
      } else {
        setPasteState('idle');
      }
    } catch (e) {
      setError(e.message || 'Failed to save the pictures.');
      setPasteState('error');
    }
  };

  const uploadBlobs = (blobs) => uploadMany(blobs, (blob) => uploadClipboardImageToImgChest({ blob }));

  const handleFilesSelected = (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length > 0) uploadMany(files, (file) => uploadImageToImgChest({ file }));
  };

  // Ctrl+V / long-press paste while the panel (or a child) has focus.
  const handlePasteEvent = (e) => {
    if (!isAdmin) return;
    const blobs = imagesFromPasteEvent(e);
    if (blobs.length > 0) {
      e.preventDefault();
      uploadBlobs(blobs);
    }
  };

  // Explicit button via the Async Clipboard API — needed on mobile, where
  // there's often no keyboard to trigger a native paste event.
  const handlePasteButton = async () => {
    setPasteState('uploading');
    setError('');
    setNotice('');
    try {
      const blobs = await imagesFromClipboardApi();
      if (blobs.length === 0) throw new Error('No image found on the clipboard. Copy a picture first, then try again.');
      await uploadBlobs(blobs);
      if (blobs.length === 1) setNotice(ONE_PICTURE_NOTE);
    } catch (e) {
      setError(e.message || 'Failed to paste image from clipboard.');
      setPasteState('error');
    }
  };

  const handleDelete = async (index) => {
    if (!window.confirm(`Remove picture ${index + 1} from "${condition.label}"?`)) return;
    setError('');
    try {
      if (onDeleteImage) await onDeleteImage(index, list);
      else await deleteConditionImage({ conditionId: condition.id, images: list, index });
    } catch (e) {
      setError(e.message || 'Failed to remove image.');
    }
  };

  const uploading = pasteState === 'uploading';
  const showTools = !hero || toolsOpen;

  return (
    <div
      className={hero ? 'pb-1 focus:outline-none' : 'px-4 pt-4 pb-3 focus:outline-none'}
      tabIndex={isAdmin ? 0 : undefined}
      onPaste={isAdmin ? handlePasteEvent : undefined}
    >
      {hero && list.length > 0 && (
        // Desktop: keep the picture a moderate size, centered (phones stay edge to edge).
        <div className="md:max-w-xl md:mx-auto">
          {/* No border/frame: edges fade into the page background */}
          <div style={BLEND_MASK}><ConditionImageGallery images={list} altBase={condition.label} fullWidth /></div>
        </div>
      )}
      <div className={hero ? 'px-4 pt-3' : ''}>
      {!hero && (
      <div className="flex items-center gap-2.5 rounded-xl bg-[#EEEAFE] px-3 py-2.5 text-[15px] font-semibold text-[#0A1F5C] mb-3">
        <ImageIcon className="w-5 h-5 text-violet-600 flex-shrink-0" />
        {list.length > 0
          ? `Images${list.length > 1 ? ` (${list.length})` : ''}`
          : `No image yet for ${condition.label}`}
      </div>
      )}

      {isAdmin && hero && (
        <div className="flex justify-end items-center gap-2">
          <a
            href={googleConditionImageUrl(condition.label)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Search Google Images for ${condition.label}`}
            title={`Find the best picture of ${condition.label} on Google`}
            className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-violet-300 bg-white shadow-sm"
          >
            <GoogleIcon className="w-4 h-4" />
          </a>
          <button
            type="button"
            onClick={() => setToolsOpen(o => !o)}
            aria-expanded={toolsOpen}
            aria-label={toolsOpen ? 'Hide picture tools' : 'Show picture tools'}
            title={toolsOpen ? 'Hide picture tools' : 'Add or remove pictures'}
            className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-violet-300 bg-white text-violet-700 shadow-sm"
          >
            <Plus className="w-4 h-4 transition-transform" style={{ transform: toolsOpen ? 'rotate(45deg)' : 'none' }} />
          </button>
        </div>
      )}

      {isAdmin && showTools && (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handlePasteButton}
            disabled={uploading}
            className="inline-flex items-center gap-2 text-[15px] font-bold text-white disabled:opacity-60 px-5 py-2.5 rounded-xl shadow-md"
            style={{ background: 'linear-gradient(135deg, #7C4DFF, #5B2FE0)' }}
          >
            {uploading
              ? <><Loader2 className="w-4 h-4 animate-spin" /> {progress || 'Uploading…'}</>
              : <><ClipboardList className="w-5 h-5" /> {list.length > 0 ? 'Paste More' : 'Paste from Clipboard'}</>}
          </button>
          <label className={`inline-flex items-center gap-2 text-[15px] font-bold px-5 py-2.5 rounded-xl border border-violet-300 bg-white text-violet-700 cursor-pointer ${uploading ? 'opacity-60 pointer-events-none' : ''}`}>
            <Upload className="w-5 h-5" /> Upload Photo(s)
            <input type="file" accept="image/*" multiple className="hidden" onChange={handleFilesSelected} disabled={uploading} />
          </label>
          {!hero && (
            <a
              href={googleConditionImageUrl(condition.label)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Search Google Images for ${condition.label}`}
              title={`Find the best picture of ${condition.label} on Google`}
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-violet-300 bg-white shadow-sm"
            >
              <GoogleIcon className="w-5 h-5" />
            </a>
          )}
        </div>
      )}

      {isAdmin && showTools && (
        <div className="mt-3">
          <PasteZone onImages={uploadBlobs} disabled={uploading} />
        </div>
      )}

      {!hero && list.length > 0 && <div className="mt-3"><ConditionImageGallery images={list} altBase={condition.label} /></div>}

      {isAdmin && showTools && list.length > 0 && (
        <div className="flex items-center justify-center gap-3 flex-wrap mt-2">
          {list.map((_, i) => (
            <button
              key={i}
              onClick={() => handleDelete(i)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-500 hover:text-red-700"
            >
              <Trash2 className="w-3 h-3" /> Remove {list.length > 1 ? `#${i + 1}` : 'picture'}
            </button>
          ))}
        </div>
      )}

      {isAdmin && showTools && (
        <p className="text-[13px] italic text-slate-500 mt-3 flex items-start gap-2">
          <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>Copy image(s), then press Paste — or pick several photos with Upload Photo(s). You can also click here and press Ctrl+V (long-press → Paste on a phone).</span>
        </p>
      )}
      {notice && <div className="text-xs text-slate-600 mt-2">ℹ {notice}</div>}
      {error && <div className="text-xs text-red-600 mt-2">⚠ {error}</div>}
      </div>
    </div>
  );
}
