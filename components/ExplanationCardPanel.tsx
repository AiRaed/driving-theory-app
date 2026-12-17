'use client';

import AiIllustrationCaption from '@/components/AiIllustrationCaption';
import ArabicDraftNote from '@/components/ArabicDraftNote';
import SaveCardButton from '@/components/SaveCardButton';
import {
  hintCardHasCopy,
  hintDialogCopy,
  hintMediaVisibility,
  isArabicHintLanguage,
  type PracticeHintCard,
} from '@/lib/learning-cards/hintDialog';

function isDirectVideo(url: string): boolean {
  return /\.(mp4|webm|ogg)(\?|#|$)/i.test(url);
}

export default function ExplanationCardPanel({
  card,
  descriptionId,
  requestSave,
  onSavedChange,
  uiLanguage,
}: {
  card: PracticeHintCard | null;
  descriptionId?: string;
  requestSave?: () => Promise<Response>;
  onSavedChange?: (saved: boolean) => void;
  uiLanguage?: string;
}) {
  if (!card || !hintCardHasCopy(card)) {
    return null;
  }
  const language = uiLanguage || 'en';
  const copy = hintDialogCopy(language);
  const media = hintMediaVisibility(card);
  const storedArabic = String(card.language || '').trim().toLowerCase() === 'ar';
  const english = storedArabic ? '' : String(card.explanation || '');
  const arabic = String(card.explanation_ar || (storedArabic ? card.explanation : '') || '');
  const showArabic = isArabicHintLanguage(language) && arabic.trim().length > 0;
  const polish = String(card.explanation_pl || '').trim();
  const showPolish = String(language || '').trim().toLowerCase() === 'pl' && polish.length > 0;
  const romanian = String(card.explanation_ro || '').trim();
  const showRomanian = String(language || '').trim().toLowerCase() === 'ro' && romanian.length > 0;
  const bengali = String(card.explanation_bn || '').trim();
  const showBengali = String(language || '').trim().toLowerCase() === 'bn' && bengali.length > 0;
  const persian = String(card.explanation_fa || '').trim();
  const showPersian = String(language || '').trim().toLowerCase() === 'fa' && persian.length > 0;
  const portuguese = String(card.explanation_pt || '').trim();
  const showPortuguese = String(language || '').trim().toLowerCase() === 'pt' && portuguese.length > 0;
  const urdu = String(card.explanation_ur || '').trim();
  const showUrdu = String(language || '').trim().toLowerCase() === 'ur' && urdu.length > 0;
  const imageUrl = media.image && card.image_url ? card.image_url : '';
  const videoUrl = media.video && card.video_url ? card.video_url : '';
  const describedByEnglish = Boolean(english);

  return (
    <div>
      {imageUrl ? (
        <div className="lt-ai-illustration">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={card.image_alt || copy.imageAltFallback}
            className="lt-hint-dialog-image lt-ai-illustration-image"
          />
          <AiIllustrationCaption language={language} imageUrl={imageUrl} />
        </div>
      ) : null}
      {videoUrl ? (
        isDirectVideo(videoUrl) ? (
          <video
            className="lt-hint-dialog-image"
            src={videoUrl}
            controls
            playsInline
            title={copy.videoTitle}
          />
        ) : (
          <iframe
            title={copy.videoTitle}
            src={videoUrl}
            className="lt-hint-dialog-video"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        )
      ) : null}
      {english.trim() ? (
        <p dir={copy.dir} lang={copy.lang} className="lt-hint-dialog-kicker" data-testid="dvsa-explanation-attribution">
          {copy.officialLabel}
        </p>
      ) : null}
      {english.trim() ? (
        <p
          id={describedByEnglish ? descriptionId : undefined}
          dir="ltr" lang="en"
          className="lt-hint-dialog-copy"
        >
          {card.explanation}
        </p>
      ) : null}
      {showPolish ? (
        <div className={english.trim() ? 'mt-3' : undefined}>
          <p dir="ltr" lang="pl" className="lt-hint-dialog-kicker">
            {copy.arabicTranslationLabel}
          </p>
          <p dir="ltr" lang="pl" className="lt-hint-dialog-copy text-start">
            {polish}
          </p>
        </div>
      ) : null}
      {showRomanian ? (
        <div className={english.trim() ? 'mt-3' : undefined}>
          <p dir="ltr" lang="ro" className="lt-hint-dialog-kicker">
            {copy.arabicTranslationLabel}
          </p>
          <p dir="ltr" lang="ro" className="lt-hint-dialog-copy text-start">
            {romanian}
          </p>
        </div>
      ) : null}
      {showBengali ? (
        <div className={english.trim() ? 'mt-3' : undefined}>
          <p dir="ltr" lang="bn" className="lt-hint-dialog-kicker">
            {copy.arabicTranslationLabel}
          </p>
          <p dir="ltr" lang="bn" className="lt-hint-dialog-copy text-start">
            {bengali}
          </p>
        </div>
      ) : null}
      {showPortuguese ? (
        <div className={english.trim() ? 'mt-3' : undefined}>
          <p dir="ltr" lang="pt" className="lt-hint-dialog-kicker">
            {copy.arabicTranslationLabel}
          </p>
          <p dir="ltr" lang="pt" className="lt-hint-dialog-copy text-start">
            {portuguese}
          </p>
        </div>
      ) : null}
      {showUrdu ? (
        <div className={english.trim() ? 'mt-3' : undefined}>
          <p dir="rtl" lang="ur" className="lt-hint-dialog-kicker text-right">
            {copy.arabicTranslationLabel}
          </p>
          <p dir="rtl" lang="ur" className="lt-hint-dialog-copy text-right">
            {urdu}
          </p>
        </div>
      ) : null}
      {showPersian ? (
        <div className={english.trim() ? 'mt-3' : undefined}>
          <p dir="rtl" lang="fa" className="lt-hint-dialog-kicker text-right">
            {copy.arabicTranslationLabel}
          </p>
          <p dir="rtl" lang="fa" className="lt-hint-dialog-copy text-start">
            {persian}
          </p>
        </div>
      ) : null}
      {showArabic ? (
        <div className={english.trim() ? 'mt-3' : undefined}>
          <p dir="rtl" lang="ar" className="lt-hint-dialog-kicker">
            {copy.arabicTranslationLabel}
          </p>
          <ArabicDraftNote show={card.arabic_review === 'draft'} />
          <p
            id={describedByEnglish ? undefined : descriptionId}
            dir="rtl"
            lang="ar"
            className="lt-hint-dialog-copy text-start"
          >
            {arabic}
          </p>
        </div>
      ) : null}
      <SaveCardButton
        cardKind="explanation"
        explanationCardId={card.id}
        requestSave={requestSave}
        onSavedChange={onSavedChange}
        tone="explanation"
        saveLabel={copy.saveLabel}
        savedLabel={copy.savedLabel}
        loginLabel={copy.loginToSave}
      />
      {copy.disclaimer ? (
        <p
          id={!describedByEnglish && !showArabic ? descriptionId : undefined}
          dir={copy.dir}
          lang={copy.lang}
          className="lt-hint-dialog-note"
        >
          {copy.disclaimer}
        </p>
      ) : null}
      {imageUrl || videoUrl ? (
        <p
          dir={copy.dir}
          lang={copy.lang}
          className="lt-hint-dialog-note"
          data-testid="lingo-media-note"
        >
          {copy.mediaDisclaimer}
        </p>
      ) : null}
    </div>
  );
}
