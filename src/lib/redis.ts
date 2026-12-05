import { createClient } from "redis";

function buildRedisClient(url: string) {
  return createClient({
    url,
    password: process.env.REDIS_PASSWORD,
    socket: {
      connectTimeout: 2000,
      reconnectStrategy: false,
    },
  });
}

type RedisClient = ReturnType<typeof buildRedisClient>;

let redisClient: RedisClient | null = null;
let connectingPromise: Promise<RedisClient | null> | null = null;
let retryAfterTimestamp = 0;

const RECONNECT_COOLDOWN_MS = 30_000;

export async function getRedisClient(): Promise<RedisClient | null> {
  // Si REDIS_URL no está configurado, Redis es opcional y no intentamos conectar
  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) {
    return null;
  }

  if (redisClient && redisClient.isOpen) {
    return redisClient;
  }

  // Cooldown tras fallo para evitar latencia y spam en cada petición
  if (Date.now() < retryAfterTimestamp) {
    return null;
  }

  if (connectingPromise) {
    return connectingPromise;
  }

  connectingPromise = (async () => {
    const client = buildRedisClient(redisUrl);

    client.on("error", (error) => console.error("Redis Client Error", error));

    try {
      await client.connect();
      redisClient = client;
      return redisClient;
    } catch (e) {
      console.warn("Could not connect to Redis, continuing without cache:", e);
      retryAfterTimestamp = Date.now() + RECONNECT_COOLDOWN_MS;
      redisClient = null;
      return null;
    } finally {
      connectingPromise = null;
    }
  })();

  return connectingPromise;
}

export async function getCachedData<T>(key: string, fetchFn: () => Promise<T>, ttl: number = 3600): Promise<T> {
  const client = await getRedisClient();
  if (!client) {
    return await fetchFn();
  }

  try {
    const cachedValue = await client.get(key);
    if (cachedValue) {
      return JSON.parse(cachedValue) as T;
    }

    const freshData = await fetchFn();
    await client.setEx(key, ttl, JSON.stringify(freshData));
    return freshData;
  } catch (error) {
    console.error("Cache error", error);
    return await fetchFn();
  }
}

export async function invalidateCache(key: string) {
  const client = await getRedisClient();
  if (client) {
    try {
      await client.del(key);
    } catch (e) {
      console.error("Invalidate cache error", e);
    }
  }
}
