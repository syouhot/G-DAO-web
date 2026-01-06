type CacheKeyFn = (...args: unknown[]) => string;

interface CacheOptions {
  ttl?: number; // ms
  key?: string | CacheKeyFn;
  storage?: "memory" | "localStorage" | "indexDB"; // 新增缓存位置
}

const memoryCache = new Map<string, { expire: number; value: unknown }>();
// 新增：缓存进行中的请求Promise
const pendingRequests = new Map<string, Promise<unknown>>();

function getCache(
  key: string,
  storage: string
): { expire: number; value: unknown } | null {
  if (storage === "memory") {
    return memoryCache.get(key) || null;
  } else if (storage === "localStorage") {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      return parsed;
    } catch {
      return null;
    }
  } else if (storage === "indexDB") {
    // 预留 indexDB 逻辑
    return null;
  }
  return null;
}

function setCache(
  key: string,
  value: unknown,
  expire: number,
  storage: string
) {
  if (storage === "memory") {
    memoryCache.set(key, { expire, value });
  } else if (storage === "localStorage") {
    localStorage.setItem(key, JSON.stringify({ expire, value }));
  } else if (storage === "indexDB") {
    // 预留 indexDB 逻辑
  }
}

export function cacheable(options: CacheOptions = {}) {
  return function <T>(
    _target: unknown,
    propertyKey: string,
    descriptor: TypedPropertyDescriptor<T>
  ): TypedPropertyDescriptor<T> | void {
    const originalMethod = descriptor.value as unknown as (
      ...args: unknown[]
    ) => Promise<unknown>;
    descriptor.value = async function (this: unknown, ...args: unknown[]) {
      const key =
        typeof options.key === "function"
          ? options.key(...args)
          : options.key || propertyKey + JSON.stringify(args);
      const storage = options.storage || "memory";
      const now = Date.now();
      const cached = getCache(key, storage);

      // 只有缓存命中且缓存值不为 null/undefined 才直接返回
      if (
        cached &&
        typeof cached.expire === "number" &&
        cached.expire > now &&
        cached.value !== null &&
        cached.value !== undefined
      ) {
        return cached.value;
      }

      // 检查是否有进行中的相同请求
      const pendingRequest = pendingRequests.get(key);
      if (pendingRequest) {
        return pendingRequest;
      }

      // 创建新的请求Promise并缓存
      const requestPromise = originalMethod.apply(this, args).then((result) => {
        // 请求完成后，设置缓存并移除进行中的请求
        setCache(key, result, now + (options.ttl || 5 * 60 * 1000), storage);
        pendingRequests.delete(key);
        return result;
      }).catch((error) => {
        // 请求失败时也要移除进行中的请求
        pendingRequests.delete(key);
        throw error;
      });

      // 将进行中的请求缓存起来
      pendingRequests.set(key, requestPromise);
      return requestPromise;
    } as unknown as T;
    return descriptor;
  };
}
