import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ApiError, withRetry, apiCache } from '../api';

describe('API Service Layer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiCache.clear();
  });

  describe('ApiError', () => {
    it('should create ApiError with correct properties', () => {
      const error = new ApiError('Test error', 404, 'NOT_FOUND');
      
      expect(error.message).toBe('Test error');
      expect(error.status).toBe(404);
      expect(error.code).toBe('NOT_FOUND');
      expect(error.name).toBe('ApiError');
    });
  });

  describe('withRetry', () => {
    it('should retry failed requests', async () => {
      let attempts = 0;
      const mockApiCall = vi.fn().mockImplementation(() => {
        attempts++;
        if (attempts < 3) {
          throw new Error('Network error');
        }
        return Promise.resolve('success');
      });

      const result = await withRetry(mockApiCall, 3, 10);
      
      expect(result).toBe('success');
      expect(mockApiCall).toHaveBeenCalledTimes(3);
    });

    it('should not retry client errors (4xx)', async () => {
      const mockApiCall = vi.fn().mockRejectedValue(new ApiError('Bad request', 400));

      await expect(withRetry(mockApiCall, 3, 10)).rejects.toThrow('Bad request');
      expect(mockApiCall).toHaveBeenCalledTimes(1);
    });
  });

  describe('apiCache', () => {
    it('should cache and retrieve data', () => {
      const testData = { id: 1, name: 'test' };
      
      apiCache.set('test-key', testData);
      const retrieved = apiCache.get('test-key');
      
      expect(retrieved).toEqual(testData);
    });

    it('should return null for expired cache', async () => {
      const testData = { id: 1, name: 'test' };
      
      apiCache.set('test-key', testData, 1); // 1ms TTL
      await new Promise(resolve => setTimeout(resolve, 10)); // 10ms 대기
      
      const retrieved = apiCache.get('test-key');
      expect(retrieved).toBeNull();
    });
  });
});