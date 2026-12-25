import { describe, expect, it } from 'vitest';
import { reviewSubmissionSchema, zipCodeSchema } from './validation';

const baseChecklist = {
  blueCheese: true,
  celery: true,
  flatsDrums: false,
  staysCrispy: true,
  evenSauce: true,
  worthDrive: true,
};

describe('zipCodeSchema', () => {
  it('accepts valid 5-digit US ZIP codes with surrounding whitespace', () => {
    const parsed = zipCodeSchema.safeParse('  18018  ');
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toBe('18018');
    }
  });

  it('rejects non-5-digit or non-numeric ZIP codes', () => {
    expect(zipCodeSchema.safeParse('1801').success).toBe(false);
    expect(zipCodeSchema.safeParse('18018-1234').success).toBe(false);
    expect(zipCodeSchema.safeParse('abcde').success).toBe(false);
  });
});

describe('reviewSubmissionSchema', () => {
  it('normalizes fields and applies defaults for blank optional text', () => {
    const parsed = reviewSubmissionSchema.safeParse({
      spotId: 'b-1',
      author: '   ',
      crispiness: 9,
      sauceHeat: 8.5,
      value: 8,
      heatLevel: 4,
      favoriteSauce: '   ',
      style: 'Bone-In',
      note: '   ',
      checklist: baseChecklist,
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.author).toBe('Local Wing Scout');
      expect(parsed.data.favoriteSauce).toBe('Classic Buffalo');
      expect(parsed.data.note).toBe('Solid wings!');
    }
  });

  it('rejects out-of-range scores and invalid heat levels', () => {
    const badScore = reviewSubmissionSchema.safeParse({
      spotId: 'b-1',
      author: 'Wing Fan',
      crispiness: 11,
      sauceHeat: 8,
      value: 8,
      heatLevel: 3,
      favoriteSauce: 'Hot',
      style: 'Bone-In',
      note: 'Too crispy?',
      checklist: baseChecklist,
    });
    expect(badScore.success).toBe(false);

    const badHeat = reviewSubmissionSchema.safeParse({
      spotId: 'b-1',
      author: 'Wing Fan',
      crispiness: 8,
      sauceHeat: 8,
      value: 8,
      heatLevel: 6,
      favoriteSauce: 'Hot',
      style: 'Bone-In',
      note: 'Off the scale',
      checklist: baseChecklist,
    });
    expect(badHeat.success).toBe(false);
  });
});
