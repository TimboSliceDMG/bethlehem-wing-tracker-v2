import type { WingSpot } from '../types/wing';

// Verified, zero-cost, zero-credit Wikimedia Commons CDN photos (0 Netlify bandwidth, 0 Google API calls)
const BUFFALO_WING_PHOTOS = [
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Buffalo_-_Wings_at_Airport_Anchor_Bar.jpg/960px-Buffalo_-_Wings_at_Airport_Anchor_Bar.jpg',
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/Buffalo_Burgers_Buffalo_Chicken_Wings_%2836082467922%29.jpg/960px-Buffalo_Burgers_Buffalo_Chicken_Wings_%2836082467922%29.jpg',
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Buffalo_wings-01.jpg/960px-Buffalo_wings-01.jpg',
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/Coast_Guard_buffalo_chicken_wings.jpg/960px-Coast_Guard_buffalo_chicken_wings.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/8/81/Homemade_buffalo_wings.jpg',
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Alitas_de_pollo_casera.jpg/960px-Alitas_de_pollo_casera.jpg',
];

const BBQ_GRILL_PHOTOS = [
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/Alitas_a_la_BBQ.jpg/960px-Alitas_a_la_BBQ.jpg',
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/-Barbeque_Chicken_-Smoke_Fire_-Family_Time_-Delicious.jpg/960px--Barbeque_Chicken_-Smoke_Fire_-Family_Time_-Delicious.jpg',
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Barbecue_chicken-01.jpg/960px-Barbecue_chicken-01.jpg',
];

const PUB_TAVERN_PHOTOS = [
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Moes_Bar_Calacoto_Bolivien_01.jpg/960px-Moes_Bar_Calacoto_Bolivien_01.jpg',
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/Frauncestavern.JPG/960px-Frauncestavern.JPG',
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/14th_St_6th_Av_td_%282022-01-06%29_34_-_Dan_and_John%27s_Wings.jpg/960px-14th_St_6th_Av_td_%282022-01-06%29_34_-_Dan_and_John%27s_Wings.jpg',
];

const ALL_WING_AND_PUB_PHOTOS = [
  ...BUFFALO_WING_PHOTOS,
  ...BBQ_GRILL_PHOTOS,
  ...PUB_TAVERN_PHOTOS,
];

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getSpotImageUrl(spot: WingSpot): string {
  const hash = hashString(`${spot.id}:${spot.name}:${spot.zip}:${spot.city}`);
  const lowerName = spot.name.toLowerCase();

  // Match char-grilled / smoked spots to BBQ & grill wing photos
  if (spot.styles.includes('Char-Grilled') || spot.styles.includes('Smoked')) {
    return BBQ_GRILL_PHOTOS[hash % BBQ_GRILL_PHOTOS.length];
  }

  // Dedicated wing spots always get crispy Buffalo wing photography
  if (lowerName.includes('wing')) {
    return BUFFALO_WING_PHOTOS[hash % BUFFALO_WING_PHOTOS.length];
  }

  // Pubs, taverns, brewpubs mix pub/tavern shots and Buffalo wing platters
  if (/(pub|tavern|brew|ale|grille|bar)/i.test(lowerName)) {
    const pool = [...BUFFALO_WING_PHOTOS, ...PUB_TAVERN_PHOTOS, ...BBQ_GRILL_PHOTOS];
    return pool[hash % pool.length];
  }

  return ALL_WING_AND_PUB_PHOTOS[hash % ALL_WING_AND_PUB_PHOTOS.length];
}
