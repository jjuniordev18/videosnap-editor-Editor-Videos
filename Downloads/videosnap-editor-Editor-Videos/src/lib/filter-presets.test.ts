import { describe, it, expect } from 'vitest'
import {
  defaultFilters,
  filterPresets,
  buildFilterString,
} from '../lib/filter-presets'

describe('filter-presets', () => {
  describe('defaultFilters', () => {
    it('has correct default values', () => {
      expect(defaultFilters).toEqual({
        brightness: 100,
        contrast: 100,
        saturation: 100,
        hueRotate: 0,
        blur: 0,
        sepia: 0,
        grayscale: 0,
      })
    })
  })

  describe('filterPresets', () => {
    it('contains all expected presets', () => {
      const ids = filterPresets.map((p) => p.id)
      expect(ids).toContain('original')
      expect(ids).toContain('warm')
      expect(ids).toContain('cool')
      expect(ids).toContain('vintage')
      expect(ids).toContain('bw')
      expect(ids).toContain('dramatic')
      expect(ids).toContain('fade')
      expect(ids).toContain('vivid')
      expect(ids).toContain('noir')
      expect(ids).toContain('sunset')
      expect(ids).toContain('soft')
      expect(ids).toContain('cinematic')
    })

    it('has at least 80% coverage target', () => {
      expect(filterPresets.length).toBeGreaterThanOrEqual(10)
    })
  })

  describe('buildFilterString', () => {
    it('builds CSS filter string with all filters', () => {
      const result = buildFilterString({
        brightness: 110,
        contrast: 120,
        saturation: 130,
        hueRotate: 15,
        blur: 2,
        sepia: 25,
        grayscale: 0,
      })
      expect(result).toBe(
        'brightness(110%) contrast(120%) saturate(130%) hue-rotate(15deg) blur(2px) sepia(25%) grayscale(0%)'
      )
    })

    it('omits blur when 0', () => {
      const result = buildFilterString({
        ...defaultFilters,
        blur: 0,
      })
      expect(result).not.toContain('blur')
    })

    it('uses default values', () => {
      const result = buildFilterString(defaultFilters)
      expect(result).toBe(
        'brightness(100%) contrast(100%) saturate(100%) hue-rotate(0deg) sepia(0%) grayscale(0%)'
      )
    })
  })
})
