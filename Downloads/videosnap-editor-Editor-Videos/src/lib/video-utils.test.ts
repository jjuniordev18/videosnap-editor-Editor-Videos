import { describe, it, expect } from 'vitest'
import {
  formatTime,
  getAspectRatioDimensions,
  getAspectRatioLabel,
  clamp,
  generateId,
  ACCEPTED_VIDEO_TYPES,
  ACCEPTED_EXTENSIONS,
} from '../lib/video-utils'

describe('video-utils', () => {
  describe('formatTime', () => {
    it('formats seconds to mm:ss', () => {
      expect(formatTime(0)).toBe('00:00')
      expect(formatTime(65)).toBe('01:05')
      expect(formatTime(125)).toBe('02:05')
      expect(formatTime(3661)).toBe('61:01')
    })

    it('formats seconds to mm:ss.ms when includeMs is true', () => {
      expect(formatTime(1.5, true)).toBe('00:01.50')
      expect(formatTime(65.25, true)).toBe('01:05.25')
    })
  })

  describe('getAspectRatioDimensions', () => {
    it('returns correct dimensions for 9:16', () => {
      const result = getAspectRatioDimensions('9:16')
      expect(result).toEqual({ width: 1080, height: 1920 })
    })

    it('returns correct dimensions for 16:9', () => {
      const result = getAspectRatioDimensions('16:9')
      expect(result).toEqual({ width: 1920, height: 1080 })
    })

    it('returns correct dimensions for 1:1', () => {
      const result = getAspectRatioDimensions('1:1')
      expect(result).toEqual({ width: 1080, height: 1080 })
    })

    it('returns default for unknown ratio', () => {
      const result = getAspectRatioDimensions('4:3' as '9:16')
      expect(result).toEqual({ width: 1080, height: 1920 })
    })
  })

  describe('getAspectRatioLabel', () => {
    it('returns correct labels', () => {
      expect(getAspectRatioLabel('9:16')).toBe('9:16 (Vertical)')
      expect(getAspectRatioLabel('16:9')).toBe('16:9 (Horizontal)')
      expect(getAspectRatioLabel('1:1')).toBe('1:1 (Quadrado)')
    })
  })

  describe('clamp', () => {
    it('returns value when within range', () => {
      expect(clamp(5, 0, 10)).toBe(5)
    })

    it('returns min when value is below', () => {
      expect(clamp(-5, 0, 10)).toBe(0)
    })

    it('returns max when value is above', () => {
      expect(clamp(15, 0, 10)).toBe(10)
    })
  })

  describe('generateId', () => {
    it('generates unique ids', () => {
      const id1 = generateId()
      const id2 = generateId()
      expect(id1).not.toBe(id2)
    })

    it('generates id with correct prefix', () => {
      const id = generateId()
      expect(id).toMatch(/^text-/)
    })
  })

  describe('ACCEPTED_VIDEO_TYPES', () => {
    it('contains mp4', () => {
      expect(ACCEPTED_VIDEO_TYPES).toContain('video/mp4')
    })
  })

  describe('ACCEPTED_EXTENSIONS', () => {
    it('contains .mp4', () => {
      expect(ACCEPTED_EXTENSIONS).toContain('.mp4')
    })
  })
})
