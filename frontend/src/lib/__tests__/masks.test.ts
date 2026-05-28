import { describe, it, expect } from 'vitest'
import { formatCpf, formatPhone, displayCpf, displayPhone, cleanDigits } from '../masks'

describe('masks', () => {
  describe('formatCpf', () => {
    it('formats 11 digits', () => {
      expect(formatCpf('12345678901')).toBe('123.456.789-01')
    })
    it('handles partial input', () => {
      expect(formatCpf('123')).toBe('123')
      expect(formatCpf('123456')).toBe('123.456')
      expect(formatCpf('123456789')).toBe('123.456.789')
    })
    it('strips non-digits', () => {
      expect(formatCpf('123.456.789-01')).toBe('123.456.789-01')
    })
    it('limits to 11 digits', () => {
      expect(formatCpf('123456789012345')).toBe('123.456.789-01')
    })
  })

  describe('formatPhone', () => {
    it('formats 11 digits (mobile)', () => {
      expect(formatPhone('11999999999')).toBe('(11) 99999-9999')
    })
    it('formats 10 digits (landline)', () => {
      expect(formatPhone('1133334444')).toBe('(11) 3333-4444')
    })
    it('handles partial input', () => {
      expect(formatPhone('11999')).toBe('(11) 999')
    })
  })

  describe('displayCpf', () => {
    it('formats raw CPF', () => {
      expect(displayCpf('12345678901')).toBe('123.456.789-01')
    })
    it('returns dash for null', () => {
      expect(displayCpf(null)).toBe('—')
    })
  })

  describe('displayPhone', () => {
    it('formats raw phone', () => {
      expect(displayPhone('11999999999')).toBe('(11) 99999-9999')
    })
    it('returns dash for null', () => {
      expect(displayPhone(null)).toBe('—')
    })
  })

  describe('cleanDigits', () => {
    it('removes non-digit chars', () => {
      expect(cleanDigits('123.456.789-01')).toBe('12345678901')
      expect(cleanDigits('(11) 99999-9999')).toBe('11999999999')
    })
  })
})
