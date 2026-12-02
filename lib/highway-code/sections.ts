/** Official GOV.UK Highway Code section pages. No other hosts are used. */

export interface HighwayCodeSection {
  url: string;
  min: number;
  max: number;
}

export const HIGHWAY_CODE_INDEX_URL = 'https://www.gov.uk/guidance/the-highway-code';

export const HIGHWAY_CODE_HIERARCHY_URL =
  'https://www.gov.uk/guidance/the-highway-code/introduction';

export const HIGHWAY_CODE_SECTIONS: HighwayCodeSection[] = [
  {
    url: 'https://www.gov.uk/guidance/the-highway-code/rules-for-pedestrians-1-to-35',
    min: 1,
    max: 35,
  },
  {
    url: 'https://www.gov.uk/guidance/the-highway-code/rules-for-users-of-powered-wheelchairs-and-mobility-scooters-36-to-46',
    min: 36,
    max: 46,
  },
  {
    url: 'https://www.gov.uk/guidance/the-highway-code/rules-about-animals-47-to-58',
    min: 47,
    max: 58,
  },
  {
    url: 'https://www.gov.uk/guidance/the-highway-code/rules-for-cyclists-59-to-82',
    min: 59,
    max: 82,
  },
  {
    url: 'https://www.gov.uk/guidance/the-highway-code/rules-for-motorcyclists-83-to-88',
    min: 83,
    max: 88,
  },
  {
    url: 'https://www.gov.uk/guidance/the-highway-code/rules-for-drivers-and-motorcyclists-89-to-102',
    min: 89,
    max: 102,
  },
  {
    url: 'https://www.gov.uk/guidance/the-highway-code/general-rules-techniques-and-advice-for-all-drivers-and-riders-103-to-158',
    min: 103,
    max: 158,
  },
  {
    url: 'https://www.gov.uk/guidance/the-highway-code/using-the-road-159-to-203',
    min: 159,
    max: 203,
  },
  {
    url: 'https://www.gov.uk/guidance/the-highway-code/road-users-requiring-extra-care-204-to-225',
    min: 204,
    max: 225,
  },
  {
    url: 'https://www.gov.uk/guidance/the-highway-code/driving-in-adverse-weather-conditions-226-to-237',
    min: 226,
    max: 237,
  },
  {
    url: 'https://www.gov.uk/guidance/the-highway-code/waiting-and-parking-238-to-252',
    min: 238,
    max: 252,
  },
  {
    url: 'https://www.gov.uk/guidance/the-highway-code/motorways-253-to-273',
    min: 253,
    max: 273,
  },
  {
    url: 'https://www.gov.uk/guidance/the-highway-code/breakdowns-and-incidents-274-to-287',
    min: 274,
    max: 287,
  },
  {
    url: 'https://www.gov.uk/guidance/the-highway-code/road-works-level-crossings-and-tramways-288-to-307',
    min: 288,
    max: 307,
  },
];

export function sectionUrlForRule(id: string): string | null {
  if (/^H\d+$/.test(id)) {
    const number = Number(id.slice(1));
    return number >= 1 && number <= 3 ? HIGHWAY_CODE_HIERARCHY_URL : null;
  }
  if (!/^\d+$/.test(id)) return null;
  const number = Number(id);
  const section = HIGHWAY_CODE_SECTIONS.find((item) => number >= item.min && number <= item.max);
  return section ? section.url : null;
}
