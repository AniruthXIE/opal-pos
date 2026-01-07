import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { v4 as uuidv4 } from 'uuid';

export interface CacheOptions {
  ttl?: number; // Time to live in seconds
}

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private redis: Redis;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    this.redis = new Redis({
      host: this.configService.get('REDIS_HOST', 'localhost'),
      port: this.configService.get('REDIS_PORT', 6379),
      password: this.configService.get('REDIS_PASSWORD'),
      db: this.configService.get('REDIS_DB', 0),
      keyPrefix: 'opal-pos:',
    });

    this.redis.on('connect', () => {
      this.logger.log('Redis connected successfully');
    });

    this.redis.on('error', (error) => {
      this.logger.error('Redis connection error:', error);
    });
  }

  async onModuleDestroy() {
    await this.redis.quit();
  }

  /**
   * Cache Management
   */

  // Set cache with optional TTL
  async set(key: string, value: any, options?: CacheOptions): Promise<void> {
    const serialized = JSON.stringify(value);

    if (options?.ttl) {
      await this.redis.setex(key, options.ttl, serialized);
    } else {
      await this.redis.set(key, serialized);
    }

    this.logger.debug(`Cache set: ${key}`);
  }

  // Get cache
  async get<T>(key: string): Promise<T | null> {
    const data = await this.redis.get(key);

    if (!data) {
      return null;
    }

    try {
      return JSON.parse(data) as T;
    } catch {
      return data as T;
    }
  }

  // Delete cache
  async del(key: string): Promise<number> {
    const result = await this.redis.del(key);
    this.logger.debug(`Cache deleted: ${key}`);
    return result;
  }

  // Delete multiple keys by pattern
  async delPattern(pattern: string): Promise<number> {
    const keys = await this.keys(pattern);

    if (keys.length === 0) {
      return 0;
    }

    return await this.redis.del(...keys);
  }

  // Check if key exists
  async exists(key: string): Promise<boolean> {
    const result = await this.redis.exists(key);
    return result === 1;
  }

  // Get all keys matching pattern
  async keys(pattern: string): Promise<string[]> {
    return await this.redis.keys(pattern);
  }

  /**
   * Cache with auto-refresh (cache-aside pattern)
   */
  async getOrSet<T>(
    key: string,
    factory: () => Promise<T>,
    options?: CacheOptions,
  ): Promise<T> {
    // Try to get from cache first
    const cached = await this.get<T>(key);

    if (cached !== null) {
      return cached;
    }

    // Cache miss - get from factory
    const value = await factory();

    // Set to cache
    await this.set(key, value, options);

    return value;
  }

  /**
   * Distributed Lock
   */
  async acquireLock(
    lockKey: string,
    ttl: number = 10,
    retries: number = 3,
    delay: number = 100,
  ): Promise<string | null> {
    const lockId = uuidv4();
    const lockValue = lockId;

    for (let i = 0; i < retries; i++) {
      const result = await this.redis.set(
        lockKey,
        lockValue,
        'PX',
        ttl * 1000,
        'NX',
      );

      if (result === 'OK') {
        this.logger.debug(`Lock acquired: ${lockKey} (${lockId})`);
        return lockId;
      }

      // Wait before retry
      await this.sleep(delay);
    }

    return null;
  }

  async releaseLock(lockKey: string, lockId: string): Promise<boolean> {
    const script = `
      if redis.call("get", KEYS[1]) == ARGV[1] then
        return redis.call("del", KEYS[1])
      else
        return 0
      end
    `;

    const result = await this.redis.eval(script, 1, lockKey, lockId);

    if (result === 1) {
      this.logger.debug(`Lock released: ${lockKey} (${lockId})`);
      return true;
    }

    return false;
  }

  /**
   * Session Management
   */
  async setSession(
    sessionId: string,
    data: any,
    ttl: number = 86400, // 24 hours default
  ): Promise<void> {
    const key = `session:${sessionId}`;
    await this.set(key, data, { ttl });
  }

  async getSession<T>(sessionId: string): Promise<T | null> {
    const key = `session:${sessionId}`;
    return await this.get<T>(key);
  }

  async deleteSession(sessionId: string): Promise<void> {
    const key = `session:${sessionId}`;
    await this.del(key);
  }

  /**
   * Rate Limiting
   */
  async checkRateLimit(
    identifier: string,
    limit: number,
    window: number,
  ): Promise<{ allowed: boolean; remaining: number }> {
    const key = `ratelimit:${identifier}`;
    const current = await this.redis.incr(key);

    if (current === 1) {
      await this.redis.expire(key, window);
    }

    return {
      allowed: current <= limit,
      remaining: Math.max(0, limit - current),
    };
  }

  /**
   * Increment/Decrement counters
   */
  async incr(key: string): Promise<number> {
    return await this.redis.incr(key);
  }

  async incrBy(key: string, value: number): Promise<number> {
    return await this.redis.incrby(key, value);
  }

  async decr(key: string): Promise<number> {
    return await this.redis.decr(key);
  }

  async decrBy(key: string, value: number): Promise<number> {
    return await this.redis.decrby(key, value);
  }

  /**
   * Health Check
   */
  async healthCheck(): Promise<boolean> {
    try {
      const result = await this.redis.ping();
      return result === 'PONG';
    } catch (error) {
      this.logger.error(`Redis health check failed: ${error}`);
      return false;
    }
  }

  /**
   * Get Redis info
   */
  async getInfo(): Promise<any> {
    const info = await this.redis.info();
    return this.parseRedisInfo(info);
  }

  /**
   * Flush all data (use with caution!)
   */
  async flushAll(): Promise<string> {
    return await this.redis.flushall();
  }

  /**
   * Helper functions
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private parseRedisInfo(info: string): Record<string, any> {
    const lines = info.split('\r\n');
    const result: Record<string, any> = {};

    for (const line of lines) {
      if (line.startsWith('#') || !line.includes(':')) {
        continue;
      }

      const [key, value] = line.split(':');
      result[key] = value;
    }

    return result;
  }
}
