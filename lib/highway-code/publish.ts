import { HIGHWAY_CODE_ATTRIBUTION, OGL_V3_URL, type HighwayLicence, type OfficialHighwayRule } from './types';

export function isGovUkHighwayRuleUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:' &&
      url.hostname === 'www.gov.uk' &&
      url.pathname.startsWith('/guidance/the-highway-code/') &&
      url.hash.startsWith('#rule') &&
      url.username === '' &&
      url.password === ''
    );
  } catch {
    return false;
  }
}

/** True only after the stored GOV.UK and OGL check allows copying and translation. */
export function licenceAllowsPublication(licence: HighwayLicence | null | undefined): boolean {
  if (!licence) return false;
  return (
    licence.name === 'Open Government Licence v3.0' &&
    licence.translation_allowed === true &&
    licence.exceptions_found === false &&
    licence.attribution === HIGHWAY_CODE_ATTRIBUTION &&
    licence.url === OGL_V3_URL &&
    licence.source_page.startsWith('https://www.gov.uk/guidance/the-highway-code') &&
    licence.statement.toLowerCase().includes('open government licence v3.0') &&
    Boolean(licence.checked_at)
  );
}

export function publishBlockReason(
  rule: OfficialHighwayRule | null,
  licence: HighwayLicence | null | undefined,
  sourceUrl: string
): string {
  if (!rule) return 'This reference has no official GOV.UK rule.';
  if (!rule.text_en.trim()) return 'Official GOV.UK text has not been stored.';
  if (rule.licence_exception) return 'This page stated a licence exception.';
  if (!licenceAllowsPublication(licence)) {
    return 'Publishing stays off until the Open Government Licence check passes.';
  }
  if (!isGovUkHighwayRuleUrl(sourceUrl)) return 'The link must be an official GOV.UK Highway Code rule.';
  return '';
}
