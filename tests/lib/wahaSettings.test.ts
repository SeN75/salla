import { describe, expect, it } from 'vitest';
import { animationsEnabled, dropdownValue, headingFont } from '../../app/lib/wahaSettings';

describe('Waha settings', () => {
  it('reads a dropdown saved as a string or as [{ value }]', () => {
    expect(dropdownValue('Changa')).toBe('Changa');
    expect(dropdownValue([{ value: 'Reem Kufi' }])).toBe('Reem Kufi');
    expect(dropdownValue(undefined)).toBeUndefined();
  });

  it('falls back to Changa 800 for a missing or unknown heading font', () => {
    expect(headingFont(undefined)).toEqual({ family: 'Changa', weight: 800 });
    expect(headingFont('Comic Sans')).toEqual({ family: 'Changa', weight: 800 });
    expect(headingFont([{ value: 'El Messiri' }])).toEqual({ family: 'El Messiri', weight: 700 });
  });

  it('keeps motion on unless the merchant turns it off', () => {
    expect(animationsEnabled(undefined)).toBe(true);
    expect(animationsEnabled(true)).toBe(true);
    expect(animationsEnabled(false)).toBe(false);
    expect(animationsEnabled('0')).toBe(false);
  });
});
