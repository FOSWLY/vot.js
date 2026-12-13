import Logger from "@vot.js/shared/utils/logger";
import { config } from "@vot.js/shared";
import { ClientSession, SessionModule } from "@vot.js/shared/types/secure";
import { getSecYaHeaders, getSignature, getUUID } from "@vot.js/shared/secure";
import {
  PartialAudioBufferObject,
  AudioBufferObject,
  StreamInterval,
  VideoTranslationAudioResponse,
} from "@vot.js/shared/protos";

import { BaseProvider } from "./base";
import { VOTJSError } from "../client";
import { VOTSessions } from "../types/client";
import { isCustomLink } from "../utils/videoData";
import { YandexSessionProtobuf, YandexVOTProtobuf } from "../protobuf";
import {
  RawClientSession,
  YandexProviderOpts,
  VideoTranslationCacheOpts,
  VideoTranslationOpts,
  VideoTranslationCacheResponse,
  VideoTranslationResponse,
  StreamPingOpts,
  StreamTranslationResponse,
  VideoTranslationFailAudioResponse,
  PartialAudioObject,
  VideoTranslationStatus,
} from "../types/providers/yandex";
import type { VideoService } from "../types/service";
import type {
  BaseStreamTranslationOpts,
  BaseVideoSubtitlesOpts,
  BaseGetSubtitlesResponse,
} from "../types/providers/base";

function validSessionFields(session: RawClientSession) {
  return (
    typeof session.secretKey === "string" &&
    session.secretKey.length > 0 &&
    typeof session.uuid === "string" &&
    session.uuid.length > 0 &&
    Number.isInteger(session.expires) &&
    session.expires > 0
  );
}

function isCurrent(
  session: ClientSession | undefined,
  now: number,
): session is ClientSession {
  return (
    !!session &&
    validSessionFields(session) &&
    Number.isFinite(session.timestamp) &&
    session.timestamp <= now &&
    now < session.timestamp + session.expires
  );
}

export class YandexProvider<
  V extends string = VideoService,
> extends BaseProvider<V> {
  paths = {
    videoTranslation: "/video-translation/translate",
    videoTranslationFailAudio: "/video-translation/fail-audio-js",
    videoTranslationAudio: "/video-translation/audio",
    videoTranslationCache: "/video-translation/cache",
    videoSubtitles: "/video-subtitles/get-subtitles",
    streamPing: "/stream-translation/ping-stream",
    streamTranslation: "/stream-translation/translate-stream",
  };

  sessions: VOTSessions = {};
  private readonly pendingSessions: Partial<
    Record<SessionModule, Promise<ClientSession>>
  > = {};
  apiToken: string | undefined;

  constructor({ apiToken, ...baseOpts }: YandexProviderOpts = {}) {
    /**
     * Headers for interacting with Yandex API
     */
    super({
      ...baseOpts,
      headers: {
        Accept: "application/x-protobuf",
        "Content-Type": "application/x-protobuf",
        ...baseOpts.headers,
      },
    });
    this.apiToken = apiToken;
  }

  get apiTokenHeader(): Record<string, string> {
    if (!this.apiToken) {
      return {};
    }

    return {
      // idk it's bug or not, but thanks who left it <3
      Authorization: `OAuth ${this.apiToken}`,
    };
  }

  mergeHeaders(...headers: Record<string, string>[]): Record<string, string> {
    return Object.assign({}, ...headers);
  }

  async getSession(module: SessionModule): Promise<ClientSession> {
    const session = this.sessions[module];
    if (isCurrent(session, Date.now() / 1000)) {
      return session;
    }

    return (this.pendingSessions[module] ??= this.createSession(module)
      .then((raw) => {
        const timestamp = Date.now() / 1000;
        // An extension may have restored its cache while the request was pending.
        const restored = this.sessions[module];
        if (isCurrent(restored, timestamp)) {
          return restored;
        }
        const created = { ...raw, timestamp };
        this.sessions[module] = created;
        return created;
      })
      .finally(() => {
        delete this.pendingSessions[module];
      }));
  }

  async createSession(module: SessionModule): Promise<RawClientSession> {
    const uuid = getUUID();
    const body = YandexSessionProtobuf.encodeSessionRequest(uuid, module);
    const res = await this.request(
      "/session/create",
      body,
      this.mergeHeaders({
        "Vtrans-Signature": await getSignature(body),
      }),
    );

    if (!res.success) {
      throw new VOTJSError("Failed to request create session", res);
    }

    let session: RawClientSession;
    try {
      session = {
        ...YandexSessionProtobuf.decodeSessionResponse(res.data),
        uuid,
      };
    } catch (err) {
      throw new VOTJSError("Failed to decode session response", err);
    }
    if (!validSessionFields(session)) {
      throw new VOTJSError("Invalid session response");
    }
    return session;
  }

  async requestVtransFailAudio(
    url: string,
    fetchOpts: Record<string, unknown> = {},
  ) {
    const res = await this.requestJSON<VideoTranslationFailAudioResponse>(
      this.paths.videoTranslationFailAudio,
      JSON.stringify({
        video_url: url,
      }),
      this.mergeHeaders({
        Accept: "application/json",
      }),
      "PUT",
      fetchOpts,
    );
    if (
      !res.success ||
      !res.data ||
      typeof res.data === "string" ||
      res.data.status !== 1
    ) {
      throw new VOTJSError(
        "Failed to request to fake video translation fail audio js",
        res,
      );
    }

    return res;
  }

  async translateVideo({
    videoData,
    requestLang = this.requestLang,
    responseLang = this.responseLang,
    translationHelp = null,
    headers = {},
    extraOpts = {},
    shouldSendFailedAudio = true,
    fetchOpts = {},
  }: VideoTranslationOpts<V>): Promise<VideoTranslationResponse> {
    const { url, duration = config.defaultDuration } = videoData;

    const session = await this.getSession("video-translation");
    const body = YandexVOTProtobuf.encodeTranslationRequest(
      url,
      duration,
      requestLang,
      responseLang,
      translationHelp,
      extraOpts,
    );

    const path = this.paths.videoTranslation;
    const vtransHeaders = await getSecYaHeaders("Vtrans", session, body, path);
    const apiTokenHeader = extraOpts.useLivelyVoice ? this.apiTokenHeader : {};
    const res = await this.request(
      path,
      body,
      this.mergeHeaders(vtransHeaders, apiTokenHeader, headers),
      undefined,
      fetchOpts,
    );

    if (!res.success) {
      throw new VOTJSError("Failed to request video translation", res);
    }

    const translationData = YandexVOTProtobuf.decodeTranslationResponse(
      res.data,
    );
    Logger.log("translateVideo", translationData);
    const {
      status,
      translationId,
    }: { status: VideoTranslationStatus; translationId: string } =
      translationData;

    switch (status) {
      case VideoTranslationStatus.FAILED:
        throw new VOTJSError(
          "Yandex couldn't translate video",
          translationData,
        );
      case VideoTranslationStatus.FINISHED:
      case VideoTranslationStatus.PART_CONTENT:
        /*
          PART_CONTENT:
            Отдает частичный контент т.е. аудио не для всего видео, а только для части (~10min)
            так же возвращается оставшееся время перевода (remainingTime) через которое нужно сделать повторный запрос,
            в котором будет возвращено полное аудио перевода и статус FINISHED.
            Если включена часть видео без перевода, то пишет "Эта часть видео еще не переведена"
        */
        if (!translationData.url) {
          throw new VOTJSError(
            "Audio link wasn't received from Yandex response",
            translationData,
          );
        }

        return {
          translationId,
          translated: true,
          url: translationData.url,
          status,
          remainingTime: translationData.remainingTime ?? -1,
        };
      case VideoTranslationStatus.WAITING:
      case VideoTranslationStatus.LONG_WAITING:
        /**
          LONG_WAITING:
            Иногда, в ответе приходит статус код 3, но видео всё, так же, ожидает перевода.
            В конечном итоге, это занимает слишком много времени,
            как-будто сервер не понимает, что данное видео уже недавно было переведено
            и заместо возвращения готовой ссылки на перевод начинает переводить видео заново
            при чём у него это получается за очень длительное время.
         */
        return {
          translationId,
          translated: false,
          status,
          remainingTime: translationData.remainingTime ?? -1,
        };
      case VideoTranslationStatus.AUDIO_REQUESTED:
        /*
          AUDIO_REQUESTED:
            Действует, только, для перевода новых видео на ютубе.
            Пока не отправлено аудио каждый новый запрос перевода будет возвращать ожидание в ~120 секунд.

            Чтобы перевод продолжился, нужно:
            А) загружать видео с ютуба в качестве 144p(?) и формате webm, а после отправлять с помощью requestVtransAudio почанково, соблюдая размер чанка (config.minChunkSize)
            Б) Отправлять requestVtransFailAudio + requestVtransAudio без самого аудио файла (ниже есть пример)
            В случае варианта Б remainingTime залагивает на 5 секундах и висит так примерно 5-10 минут.
        */

        if (url.startsWith("https://youtu.be/") && shouldSendFailedAudio) {
          // try to fix with fake requests (only for youtube)
          await this.requestVtransFailAudio(url, fetchOpts);
          await this.requestVtransAudio(
            url,
            translationData.translationId,
            {
              audioFile: new Uint8Array(0),
              fileId: `fallback-empty-audio:video-translation:${videoData.videoId}`,
            },
            undefined,
            undefined,
            fetchOpts,
          );
          return await this.translateVideo({
            videoData,
            requestLang,
            responseLang,
            translationHelp,
            headers,
            extraOpts: { ...extraOpts, firstRequest: false },
            shouldSendFailedAudio: false,
            fetchOpts,
          });
        }

        return {
          translationId,
          translated: false,
          status,
          remainingTime: translationData.remainingTime ?? -1,
        };
      case VideoTranslationStatus.SESSION_REQUIRED:
        throw new VOTJSError(
          "Yandex auth required to translate video. See docs for more info",
          translationData,
        );
      default:
        Logger.error("Unknown response", translationData);
        throw new VOTJSError("Unknown response from Yandex", translationData);
    }
  }

  async requestVtransAudio(
    url: string,
    translationId: string,
    audioBuffer: AudioBufferObject,
    partialAudio?: never,
    headers?: Record<string, string>,
    fetchOpts?: Record<string, unknown>,
  ): Promise<VideoTranslationAudioResponse>;
  async requestVtransAudio(
    url: string,
    translationId: string,
    audioBuffer: PartialAudioBufferObject,
    partialAudio: PartialAudioObject,
    headers?: Record<string, string>,
    fetchOpts?: Record<string, unknown>,
  ): Promise<VideoTranslationAudioResponse>;
  async requestVtransAudio(
    url: string,
    translationId: string,
    audioBuffer: AudioBufferObject | PartialAudioBufferObject,
    partialAudio?: PartialAudioObject,
    headers: Record<string, string> = {},
    fetchOpts: Record<string, unknown> = {},
  ): Promise<VideoTranslationAudioResponse> {
    const session = await this.getSession("video-translation");
    let body: Uint8Array;

    if (YandexVOTProtobuf.isPartialAudioBuffer(audioBuffer)) {
      if (!partialAudio) {
        throw new VOTJSError(
          "Partial audio metadata is required for partial audio buffer",
          audioBuffer,
        );
      }

      body = YandexVOTProtobuf.encodeTranslationAudioRequest(
        url,
        translationId,
        audioBuffer,
        partialAudio,
      );
    } else {
      body = YandexVOTProtobuf.encodeTranslationAudioRequest(
        url,
        translationId,
        audioBuffer,
        undefined,
      );
    }

    const path = this.paths.videoTranslationAudio;
    const vtransHeaders = await getSecYaHeaders("Vtrans", session, body, path);

    const res = await this.request(
      path,
      body,
      this.mergeHeaders(vtransHeaders, headers),
      "PUT",
      fetchOpts,
    );

    if (!res.success) {
      throw new VOTJSError("Failed to request video translation audio", res);
    }

    return YandexVOTProtobuf.decodeTranslationAudioResponse(res.data);
  }

  async getSubtitles({
    videoData,
    requestLang = this.requestLang,
    headers = {},
    fetchOpts = {},
  }: BaseVideoSubtitlesOpts<V>): Promise<BaseGetSubtitlesResponse> {
    const { url } = videoData;
    const session = await this.getSession("video-translation");
    const body = YandexVOTProtobuf.encodeSubtitlesRequest(url, requestLang);
    const path = this.paths.videoSubtitles;
    const vsubsHeaders = await getSecYaHeaders("Vsubs", session, body, path);
    const res = await this.request(
      path,
      body,
      this.mergeHeaders(vsubsHeaders, headers),
      undefined,
      fetchOpts,
    );

    if (!res.success) {
      throw new VOTJSError("Failed to request video subtitles", res);
    }

    const subtitlesData = YandexVOTProtobuf.decodeSubtitlesResponse(res.data);
    const subtitles = subtitlesData.subtitles.map((subtitle) => {
      const { language, url, translatedLanguage, translatedUrl } = subtitle;
      return {
        language,
        url,
        translatedLanguage,
        translatedUrl,
      };
    });
    return {
      waiting: subtitlesData.waiting,
      subtitles,
    };
  }

  /**
   * @includeExample examples/stream.ts[7:44]
   */
  async pingStream({
    pingId,
    headers = {},
    fetchOpts = {},
  }: StreamPingOpts): Promise<true> {
    const session = await this.getSession("video-translation");
    const body = YandexVOTProtobuf.encodeStreamPingRequest(pingId);

    const path = this.paths.streamPing;
    const vtransHeaders = await getSecYaHeaders("Vtrans", session, body, path);

    const res = await this.request(
      path,
      body,
      this.mergeHeaders(vtransHeaders, headers),
      undefined,
      fetchOpts,
    );

    if (!res.success) {
      throw new VOTJSError("Failed to request stream ping", res);
    }

    // server response doesn't have body
    return true;
  }

  /**
   * @includeExample examples/stream.ts[7:44]
   */
  async translateStream({
    videoData,
    requestLang = this.requestLang,
    responseLang = this.responseLang,
    headers = {},
    fetchOpts = {},
  }: BaseStreamTranslationOpts<V>): Promise<StreamTranslationResponse> {
    const { url } = videoData;
    if (isCustomLink(url)) {
      throw new VOTJSError(
        "Unsupported video URL for getting stream translation",
      );
    }

    const session = await this.getSession("video-translation");
    const body = YandexVOTProtobuf.encodeStreamRequest(
      url,
      requestLang,
      responseLang,
    );

    const path = this.paths.streamTranslation;
    const vtransHeaders = await getSecYaHeaders("Vtrans", session, body, path);

    const res = await this.request(
      path,
      body,
      this.mergeHeaders(vtransHeaders, headers),
      undefined,
      fetchOpts,
    );

    if (!res.success) {
      throw new VOTJSError("Failed to request stream translation", res);
    }

    const translateResponse = YandexVOTProtobuf.decodeStreamResponse(res.data);

    const interval: StreamInterval = translateResponse.interval;
    switch (interval) {
      case StreamInterval.NO_CONNECTION:
      case StreamInterval.TRANSLATING:
        return {
          translated: false,
          interval,
          message:
            interval === StreamInterval.NO_CONNECTION
              ? "streamNoConnectionToServer"
              : "translationTakeFewMinutes",
        };
      case StreamInterval.STREAMING: {
        if (translateResponse.pingId === undefined) {
          throw new VOTJSError(
            "Stream ping id wasn't received from Yandex response",
            translateResponse,
          );
        }

        if (!translateResponse.translatedInfo) {
          throw new VOTJSError(
            "Stream translation info wasn't received from Yandex response",
            translateResponse,
          );
        }

        return {
          translated: true,
          interval,
          pingId: translateResponse.pingId,
          result: translateResponse.translatedInfo,
        };
      }
      default:
        Logger.error("Unknown response", translateResponse);
        throw new VOTJSError("Unknown response from Yandex", translateResponse);
    }
  }

  async translateVideoCache({
    videoData,
    requestLang = this.requestLang,
    responseLang = this.responseLang,
    headers = {},
    fetchOpts = {},
  }: VideoTranslationCacheOpts<V>): Promise<VideoTranslationCacheResponse> {
    const { url, duration = config.defaultDuration } = videoData;

    const session = await this.getSession("video-translation");
    const body = YandexVOTProtobuf.encodeTranslationCacheRequest(
      url,
      duration,
      requestLang,
      responseLang,
    );

    const path = this.paths.videoTranslationCache;
    const vtransHeaders = await getSecYaHeaders("Vtrans", session, body, path);

    const res = await this.request(
      path,
      body,
      this.mergeHeaders(vtransHeaders, headers),
      "POST",
      fetchOpts,
    );

    if (!res.success) {
      throw new VOTJSError("Failed to request video translation cache", res);
    }

    return YandexVOTProtobuf.decodeTranslationCacheResponse(res.data);
  }
}
