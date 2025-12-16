import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useApi } from '../useApi';
import { ApiError } from '../../services/api';

describe('useApi Hook', () => {
  it('should initialize with correct default state', () => {
    const { result } = renderHook(() => useApi());
    
    expect(result.current.data).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('should handle successful API call', async () => {
    const { result } = renderHook(() => useApi());
    const mockApiCall = vi.fn().mockResolvedValue({ id: 1, name: 'test' });

    await act(async () => {
      await result.current.execute(mockApiCall);
    });

    expect(result.current.data).toEqual({ id: 1, name: 'test' });
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('should handle API errors', async () => {
    const { result } = renderHook(() => useApi());
    const mockApiCall = vi.fn().mockRejectedValue(new ApiError('Test error', 400));

    await act(async () => {
      try {
        await result.current.execute(mockApiCall);
      } catch (error) {
        // 오류가 발생하는 것이 예상됨
      }
    });

    expect(result.current.data).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe('Test error');
  });

  it('should set loading state during API call', async () => {
    const { result } = renderHook(() => useApi());
    let resolvePromise: (value: any) => void;
    const mockApiCall = vi.fn().mockImplementation(() => {
      return new Promise((resolve) => {
        resolvePromise = resolve;
      });
    });

    act(() => {
      result.current.execute(mockApiCall);
    });

    // API 호출 중에는 loading이 true여야 함
    expect(result.current.loading).toBe(true);
    expect(result.current.error).toBeNull();

    await act(async () => {
      resolvePromise({ id: 1, name: 'test' });
    });

    expect(result.current.loading).toBe(false);
  });

  it('should reset state correctly', () => {
    const { result } = renderHook(() => useApi());
    
    // 초기 상태 설정
    act(() => {
      result.current.execute(() => Promise.resolve({ id: 1, name: 'test' }));
    });

    act(() => {
      result.current.reset();
    });

    expect(result.current.data).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('should clear error only', async () => {
    const { result } = renderHook(() => useApi());
    const mockApiCall = vi.fn().mockRejectedValue(new Error('Test error'));

    await act(async () => {
      try {
        await result.current.execute(mockApiCall);
      } catch (error) {
        // 오류가 발생하는 것이 예상됨
      }
    });

    expect(result.current.error).toBe('Test error');

    act(() => {
      result.current.clearError();
    });

    expect(result.current.error).toBeNull();
    expect(result.current.data).toBeNull(); // 데이터는 그대로 유지
    expect(result.current.loading).toBe(false);
  });
});