import {
  ABOUT_LEARNING_MATERIALS_TITLE,
  ABOUT_LEARNING_MATERIALS_TITLE_AR,
  ABOUT_LEARNING_MATERIALS_TITLE_PL,
  ABOUT_LEARNING_MATERIALS_TITLE_BN,
  ABOUT_LEARNING_MATERIALS_TITLE_FA,
  ABOUT_LEARNING_MATERIALS_TITLE_PT,
  ABOUT_LEARNING_MATERIALS_TITLE_RO,
  ABOUT_LEARNING_MATERIALS_TITLE_UR,
  DVSA_CROWN_COPYRIGHT_STATEMENT,
  DVSA_REVISION_BANK_STATEMENT,
  LINGO_INDEPENDENT_STATEMENT,
  LINGO_INDEPENDENT_STATEMENT_AR,
  LINGO_INDEPENDENT_STATEMENT_PL,
  LINGO_INDEPENDENT_STATEMENT_BN,
  LINGO_INDEPENDENT_STATEMENT_FA,
  LINGO_INDEPENDENT_STATEMENT_PT,
  LINGO_INDEPENDENT_STATEMENT_RO,
  LINGO_INDEPENDENT_STATEMENT_UR,
  REVISION_NOT_LIVE_TEST,
  REVISION_NOT_LIVE_TEST_AR,
  REVISION_NOT_LIVE_TEST_PL,
  REVISION_NOT_LIVE_TEST_BN,
  REVISION_NOT_LIVE_TEST_FA,
  REVISION_NOT_LIVE_TEST_PT,
  REVISION_NOT_LIVE_TEST_RO,
  REVISION_NOT_LIVE_TEST_UR,
} from '@/lib/legal/dvsaLicence';

type DvsaLicenceNoticeProps = {
  lang?: string;
  /** Dashboard section, with the required heading. */
  heading?: boolean;
  /** Short distinction line used beside the mandatory English statements. */
  showDistinction?: boolean;
  className?: string;
};

export default function DvsaLicenceNotice({
  lang,
  heading = false,
  showDistinction = false,
  className = '',
}: DvsaLicenceNoticeProps) {
  const arabic = lang === 'ar';
  const polish = lang === 'pl';
  const urdu = lang === 'ur';
  const romanian = lang === 'ro';
  const bengali = lang === 'bn';
  const persian = lang === 'fa';
  const portuguese = lang === 'pt';

  const body = (
    <div className="space-y-2">
      {showDistinction ? (
        <p
          dir={arabic || urdu || persian ? 'rtl' : 'ltr'}
          lang={arabic ? 'ar' : urdu ? 'ur' : persian ? 'fa' : polish ? 'pl' : romanian ? 'ro' : bengali ? 'bn' : portuguese ? 'pt' : 'en'}
          className="text-sm leading-relaxed text-[#4E5D73]"
        >
          {arabic
            ? REVISION_NOT_LIVE_TEST_AR
            : urdu
              ? REVISION_NOT_LIVE_TEST_UR
              : polish
                ? REVISION_NOT_LIVE_TEST_PL
                : romanian
                  ? REVISION_NOT_LIVE_TEST_RO
                  : bengali
                    ? REVISION_NOT_LIVE_TEST_BN
                    : persian
                      ? REVISION_NOT_LIVE_TEST_FA
                      : portuguese
                        ? REVISION_NOT_LIVE_TEST_PT
                        : REVISION_NOT_LIVE_TEST}
        </p>
      ) : null}
      <p lang="en" dir="ltr" className="text-sm leading-relaxed text-[#4E5D73]">
        {DVSA_REVISION_BANK_STATEMENT}
      </p>
      <p lang="en" dir="ltr" className="text-sm leading-relaxed text-[#4E5D73]">
        {DVSA_CROWN_COPYRIGHT_STATEMENT}
      </p>
      <p lang="en" dir="ltr" className="text-sm leading-relaxed text-[#4E5D73]">
        {LINGO_INDEPENDENT_STATEMENT}
      </p>
      {arabic ? (
        <p dir="rtl" lang="ar" className="text-sm leading-relaxed text-[#4E5D73]">
          {LINGO_INDEPENDENT_STATEMENT_AR}
        </p>
      ) : null}
      {polish ? (
        <p dir="ltr" lang="pl" className="text-sm leading-relaxed text-[#4E5D73]">
          {LINGO_INDEPENDENT_STATEMENT_PL}
        </p>
      ) : null}
      {urdu ? (
        <p dir="rtl" lang="ur" className="text-sm leading-relaxed text-[#4E5D73]">
          {LINGO_INDEPENDENT_STATEMENT_UR}
        </p>
      ) : null}
      {romanian ? (
        <p dir="ltr" lang="ro" className="text-sm leading-relaxed text-[#4E5D73]">
          {LINGO_INDEPENDENT_STATEMENT_RO}
        </p>
      ) : null}
      {bengali ? (
        <p dir="ltr" lang="bn" className="text-sm leading-relaxed text-[#4E5D73]">
          {LINGO_INDEPENDENT_STATEMENT_BN}
        </p>
      ) : null}
      {persian ? (
        <p dir="rtl" lang="fa" className="text-sm leading-relaxed text-[#4E5D73]">
          {LINGO_INDEPENDENT_STATEMENT_FA}
        </p>
      ) : null}
      {portuguese ? (
        <p dir="ltr" lang="pt" className="text-sm leading-relaxed text-[#4E5D73]">
          {LINGO_INDEPENDENT_STATEMENT_PT}
        </p>
      ) : null}
    </div>
  );

  if (!heading) {
    return <div className={className}>{body}</div>;
  }

  return (
    <section
      className={`rounded-2xl border border-[#E6EDF5] bg-white px-4 py-4 sm:px-5 ${className}`}
      aria-labelledby="about-learning-materials"
    >
      <h2 id="about-learning-materials" className="text-sm font-bold text-[#102D4E]" lang="en" dir="ltr">
        {ABOUT_LEARNING_MATERIALS_TITLE}
      </h2>
      {arabic ? (
        <p className="mt-0.5 text-sm font-semibold text-[#102D4E]" dir="rtl" lang="ar">
          {ABOUT_LEARNING_MATERIALS_TITLE_AR}
        </p>
      ) : null}
      {polish ? (
        <p className="mt-0.5 text-sm font-semibold text-[#102D4E]" dir="ltr" lang="pl">
          {ABOUT_LEARNING_MATERIALS_TITLE_PL}
        </p>
      ) : null}
      {urdu ? (
        <p className="mt-0.5 text-sm font-semibold text-[#102D4E]" dir="rtl" lang="ur">
          {ABOUT_LEARNING_MATERIALS_TITLE_UR}
        </p>
      ) : null}
      {romanian ? (
        <p className="mt-0.5 text-sm font-semibold text-[#102D4E]" dir="ltr" lang="ro">
          {ABOUT_LEARNING_MATERIALS_TITLE_RO}
        </p>
      ) : null}
      {bengali ? (
        <p className="mt-0.5 text-sm font-semibold text-[#102D4E]" dir="ltr" lang="bn">
          {ABOUT_LEARNING_MATERIALS_TITLE_BN}
        </p>
      ) : null}
      {persian ? (
        <p className="mt-0.5 text-sm font-semibold text-[#102D4E]" dir="rtl" lang="fa">
          {ABOUT_LEARNING_MATERIALS_TITLE_FA}
        </p>
      ) : null}
      {portuguese ? (
        <p className="mt-0.5 text-sm font-semibold text-[#102D4E]" dir="ltr" lang="pt">
          {ABOUT_LEARNING_MATERIALS_TITLE_PT}
        </p>
      ) : null}
      <div className="mt-2">{body}</div>
    </section>
  );
}
