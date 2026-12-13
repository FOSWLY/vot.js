import { config } from "@vot.js/shared";

import { YandexProvider } from "./yandex";
import { VOTJSError } from "../client";
import { ClientResponse } from "../types/client";
import { YandexProviderOpts } from "../types/providers/yandex";
import { VideoService } from "../types/service";

export class VOTNextWorkerProvider<
  V extends string = VideoService,
> extends YandexProvider<V> {
  constructor(opts: YandexProviderOpts = {}) {
    super({ ...opts, host: opts.host ?? config.hostWorker });
  }

  override mergeHeaders(
    ...headers: Record<string, string>[]
  ): Record<string, string> {
    const data = Object.assign({}, this.headers, ...headers);
    try {
      return {
        "User-Agent": `vot.js/${config.version}`,
        "X-VOT-Headers": btoa(JSON.stringify(data)),
      };
    } catch {
      throw new VOTJSError("Failed to encode headers for VOT Worker request");
    }
  }
}

/**
 * @deprecated Use `VOTNextWorkerProvider` instead. This class is kept for backward compatibility and will be merged with `VOTNextWorkerProvider` in the future
 */
export class VOTWorkerProvider<
  V extends string = VideoService,
> extends YandexProvider<V> {
  constructor(opts: YandexProviderOpts = {}) {
    super({ ...opts, host: opts.host ?? config.hostWorker });
  }

  override async request<T = ArrayBuffer>(
    path: string,
    body: Uint8Array,
    headers: Record<string, string> = {},
    method = "POST",
    fetchOpts: Record<string, unknown> = {},
  ): Promise<ClientResponse<T>> {
    try {
      const options = this.getOpts(
        JSON.stringify({
          headers: {
            ...this.headers,
            ...headers,
          },
          body: Array.from(body),
        }),
        {
          "Content-Type": "application/json",
        },
        method,
        fetchOpts,
      );

      const res = await this.fetch(
        `${this.schema}://${this.host}${path}`,
        options,
      );
      const data = (await res.arrayBuffer()) as T;
      return {
        success: res.status === 200,
        data,
      };
    } catch (err) {
      return {
        success: false,
        data: (err as Error)?.message ?? String(err),
      };
    }
  }

  override async requestJSON<T = unknown>(
    path: string,
    body: unknown = null,
    headers: Record<string, string> = {},
    method = "POST",
    fetchOpts: Record<string, unknown> = {},
  ): Promise<ClientResponse<T>> {
    try {
      const options = this.getOpts(
        JSON.stringify({
          headers: {
            ...this.headers,
            "Content-Type": "application/json",
            Accept: "application/json",
            ...headers,
          },
          body,
        }),
        {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        method,
        fetchOpts,
      );

      const res = await this.fetch(
        `${this.schema}://${this.host}${path}`,
        options,
      );
      const data = (await res.json()) as T;

      return {
        success: res.status === 200,
        data,
      };
    } catch (err) {
      return {
        success: false,
        data: (err as Error)?.message ?? String(err),
      };
    }
  }
}

export { VOTWorkerProvider as VOTLegacyWorkerProvider };
