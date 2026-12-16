import type { DataAdapter } from "obsidian";
import type { Cache } from "./settings";

/**
 * Keeps downloaded Qur'an and hadith text in a JSON file in the plugin
 * folder, so each text is downloaded once and then works offline.
 */
export class PersistentCache implements Cache {
  private data: Record<string, unknown> = {};
  private timer: number | null = null;

  constructor(
    private adapter: DataAdapter,
    private path: string,
  ) {}

  async load(): Promise<void> {
    try {
      if (await this.adapter.exists(this.path)) {
        this.data = JSON.parse(await this.adapter.read(this.path)) as Record<string, unknown>;
      }
    } catch {
      this.data = {};
    }
  }

  get<T>(key: string): T | undefined {
    return this.data[key] as T | undefined;
  }

  set(key: string, value: unknown): void {
    this.data[key] = value;
    if (this.timer !== null) window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => void this.flush(), 2000);
  }

  async flush(): Promise<void> {
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
    try {
      await this.adapter.write(this.path, JSON.stringify(this.data));
    } catch (error) {
      console.error("Islamic Notes: could not save the cache", error);
    }
  }

  size(): number {
    return Object.keys(this.data).length;
  }

  async clear(): Promise<void> {
    this.data = {};
    await this.flush();
  }
}
