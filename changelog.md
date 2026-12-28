# 3.3.1

## Ext

- Removed `#video-preview` video containers for youtube

## Shared

- [!] Drop `chromiumRevision` field from config
- Added `chromiumVersion`, `secChUa` and `secChUaFullVersionList` field in config
- Replaced partial runtime generationg `sec-ch-ua` and `sec-ch-ua-full-version-list` with static build-time generation and automatic updates on new browser releases
- Bump `componentVersion` value
- Bump `sec-ch-ua` secure headers to chromium 156
- Bump `userAgent` header

## Workspace

- Added `sec-ch-ua`, `sec-ch-ua-full-version-list` and `user-agent` headers auto updater
- Replaced Bun semver with own checker (since with Bun 1.5 it returns false for all `x.y.z.w` versions)
- Fixed set package version instead of browser version in fetch Yandex RSS

# 3.3.0

## Node

- Added TED talk support (`ted.com/talks` thx @immensaccessum
  in #154)

## Ext

- Added TED talk support (`ted.com/talks` thx @immensaccessum
  in #154)
- Added fallback volume param for `getVolume` method in YoutubeHelper
- Fixed Twitter with new layout

## Shared

- [!] Added separated folder for helpers (`/utils/kinopoisk` -> `/helpers/kinopoisk`)
- Bump `ts_proto` depends
- Bump `componentVersion` value

## Workspace

- Bump depends

# 3.2.5

## Ext

- Fixed Yandex Disk event selector

## Shared

- Bump `componentVersion` value

# 3.2.4

## Ext

- Fixed Yandex Disk selector

## Shared

- Bump `componentVersion` value

# 3.2.3

## Shared

- Bump `componentVersion` value
- Bump `sec-ch-ua` secure headers to chromium 154
- Bump `userAgent` header

# 3.2.2

## Ext

- Added `translationHelp` for some cases in Bilibili

# 3.2.1

## Ext

- Added support Edx (`edx.org`, thx @AlexGromer in #143)
- Added shared `plyrVideoWrapper` selector
- Improved `JWPlayerHelper`

## Ext & Node

- Added support for new sites:
  - AcFun (`https://www.acfun.cn/`)
  - Beacon (`https://beacon.tv/`)
  - Bluesky (`https://bsky.app/`)
  - BFMTV / RMC BFM (`https://www.bfmtv.com/`)
  - Brightcove (`https://players.brightcove.net/`)
  - CHZZK (`https://chzzk.naver.com/`)
  - Craftsy (`https://www.craftsy.com/`)
  - Gettr (`https://gettr.com/`)
  - Huya (`https://www.huya.com/`)
  - JW Platform (`https://content.jwplatform.com/`, `https://cdn.jwplayer.com/`)
  - Medal.tv (`https://medal.tv/`)
  - Naver TV (`https://m.naver.com/shorts/`, `https://tv.naver.com/`)
  - NYTimes (`https://www.nytimes.com/`, `https://graphics8.nytimes.com/`)
  - NZ Herald (`https://www.nzherald.co.nz/`)
  - OneFootball (`https://onefootball.com/`)
  - RedGifs (`https://www.redgifs.com/`)
  - Snapchat Spotlight (`https://www.snapchat.com/spotlight/`)
  - Vidlii (`https://www.vidlii.com/`)
  - Vidly (`https://vid.ly/`)
  - VideoPress (`https://videopress.com/`, `https://video.wordpress.com/`)
  - WSJ / Barron's (`https://www.wsj.com/`)
  - Zhihu (`https://www.zhihu.com/zvideo/`)
- Removed stale `// eslint-disable-next-line @typescript-eslint/require-await` comments

## Shared

- Added `CardResponse` type for Naver TV
- Added `VideoInfo` type for VideoPress
- Bump `componentVersion` value
- Bump `sec-ch-ua` secure headers to chromium 152
- Bump `userAgent` header

## Workspace

- Bump depends

# 3.2.0

## Ext

- [!] Moved static `getPlayer` and `getTechEl` from `VideoJSHelper` to global functions
- [!] Removed static `getPlayer` from `CourseraHelper`, use `getPlayer<CourseraPlayer.PlayerOptions>()` instead
- Added `getVideoDataByPlayer` in `FlowplayerHelper`, also added minimal types for player
- Fixed translation with many helpers:
  - SpankBang
  - xHamster
  - rule34video
  - Facebook (videos)
  - Eporner
  - Banned.video (without getVideoData. Also, now we request translation with embed url instead of base url)
  - Archive.org
- Added support Eporner embed. Also, now we request translation with embed url instead of base url
- Removed `madmaxworld.tv` from banned.video mirrors
- Fixed Egghead selector
- Updated Facebook video selector that caused button to go out of bounds
- Added get subtitles for xHamster

## Node

- Added support Eporner embed. Also, now we request translation with embed url instead of base url
- Fixed Banned.video (without getVideoData). Also, now we request translation with embed url instead of base url
- Updated Archive.org getVideoId logic
- Removed `madmaxworld.tv` from banned.video mirrors

# 3.1.6

## Ext

- Added support TikTok feed
- Added support get subtitles for TikTok
- Added support Kinopoisk trailers (`https://www.kinopoisk.ru/`)
- Added YouTube API player response types
- Added option to set media proxy host (#144)
- Fixed PreserveTube helper for some cases
- Refactored repeated video source retrieval logic to use `getVideoSrc` utility function

## Shared

- Removed outdated Invidious, ProxiTok alternative URLs
- Added autoencode url in `proxyMedia` utility function
- Bump `componentVersion` value

# 3.1.5

## Ext

- Added support for Dropout (`https://www.dropout.tv/`) (thx @turboenotak in #140)

## Shared

- Bump `componentVersion` value

# 3.1.4

## Node

- Fix `VOTAgent` for Bun

# 3.1.3

## Ext

- Added minimal types for `getPlayer` method in `PlyrPlayer` class
- Added title and duration for JOI Database data
- Fixed selector for JOI Database (read [voice-over-translation#1851](https://github.com/ilyhalight/voice-over-translation/pull/1851))

## Node

- Fixed work with fetch agent in Node.js <26. Current minimum supported Node.js version is 22.19.0
- Added title and duration for JOI Database (#136)

# 3.1.2

## Shared

- Removed `lv` and `lt` from `availableLangs` (no longer available via API)

## Workspace

- Temporary disabled `removeComments` in build tsconfig
- Removed unused `@toil/typebox-genx` dev dependency

# 3.1.1

## Ext

- Added support for JOI Database (`https://www.the-joi-database.com/`) (thx @DeMoN288 in #132)

## Node

- Added support for JOI Database (`https://www.the-joi-database.com/`)

## Core

- Added `joidatabase` for VideoService
- [!] Deprecate some types. All deprecated types will be removed in future releases:

  **Migration guide** (usually rename or/and move types, no changes in fields):

  a. moved `types/yandex.ts` -> `types/providers/base.ts` and renamed:

  - `VideoSubtitlesOpts` -> `BaseVideoSubtitlesOpts`
  - `StreamTranslationOpts` -> `BaseStreamTranslationOpts`
  - `SubtitleItem` -> `GetSubtitleItem`
  - `GetSubtitlesResponse` -> `BaseGetSubtitlesResponse`

  b. moved `types/yandex.ts` -> `types/providers/yandex.ts`:

  - `StreamPingOptions` -> `StreamPingOpts` (and renamed)
  - `TranslationExtraOpts` -> `VideoTranslationExtraOpts` (and renamed)
  - `TranslationHelpTarget` -> `VideoTranslationHelpTarget` (and renamed)
  - `TranslationHelp` -> `VideoTranslationHelp` (and renamed)
  - `VideoTranslationStatus`
  - `VideoTranslationCacheOpts`
  - `VideoTranslationCacheItem`
  - `VideoTranslationCacheResponse`
  - `VideoTranslationOpts`
  - `TranslatedVideoTranslationResponse`
  - `WaitingVideoTranslationResponse`
  - `VideoTranslationResponse`
  - `StreamTranslationObject`
  - `TranslatedStreamTranslationResponse`
  - `WaitingStreamTranslationResponse`
  - `StreamTranslationResponse`
  - `VideoTranslationFailAudioResponse`
  - `AudioDownloadType`
  - `AudioBufferObject` (re-export from `@vot.js/shared`)
  - `PartialAudioBufferObject` (re-export from `@vot.js/shared`)

  c. just renamed:

  - `YandexVideoTranslationOpts` -> `VideoTranslationOpts` (`types/providers/yandex.ts`)

  d. will removed in future:

  - `FileIdObject` (`types/yandex.ts`)

- [!] Removed old unused vot-backend methods (`/utils/vot.ts`) and types (`types/vot.ts`)
- Added support for set inplace `fetchOpts` for all providers methods (except `getSession` and `createSession` methods in `YandexProvider`)
- Added re-export `StreamInterval` and `VideoTranslationAudioResponse` to `types/providers/yandex.ts` from `@vot.js/shared/protos`
- Method `pingStream` in `YandexProvider` now returns correct type `Promise<true>` instead of `Promise<boolean>`

## Shared

- Bump `componentVersion` value

# 3.1.0

> [!CAUTION]
> VOTWorkerProvider is deprecated now. Please use `VOTNextWorkerProvider` with new vot-worker service

## Core

- [!] `VOTWorkerProvider` mark as deprecated. This class is kept for backward compatibility and will be merged with `VOTNextWorkerProvider` in the future
- Added `VOTNextWorkerProvider` class for new vot-worker service
- Added `VOTLegacyWorkerProvider` alias for `VOTWorkerProvider` class to avoid future changes in existing code

## Shared

- Renamed `unknown3` to `configVersion` in `VideoTranslationRequest` proto schema
- Bump `componentVersion` value

## Workspace

- Added caching Yandex component version to `.yabrover_cache` file to avoid unnecessary requests to Yandex RSS feed
- Better console logs for Yandex version fetching and caching

# 3.0.4

## Ext

- Fixed Netacad helper
- Added `querySelectorDeep` utility function, available from `/utils/dom`
- Added support ShadowRoot for VideoJS player
- Added check all candidates for find `.mp4` / `.webm` video url in VideoJS Helper instead of return first candidate that can be `.m3u8` url
- Removed duplicate code for `getTechEl` in VideoJS Helper
- Removed outdated exports `/utils/vot`, `/protobuf`, `/typebox/*` from package.json

## Node

- Removed outdated export `/typebox/*` from package.json

## Core

- Removed outdated export `/typebox/*` from package.json

## Shared

- Removed outdated export `/typebox/*` from package.json
- Bump `componentVersion` value

# 3.0.3

## Core

- Changed default `fileId` to `fallback-empty-audio:<purpose>:<videoId>` for failed audio in translateVideo `shouldSendFailedAudio` section

## Ext

- Added parse Coursera lab and other non-lecture item urls (#130)

## Shared

- Bump `sec-ch-ua` secure headers to chromium 150
- Bump `userAgent` header
- Bump `componentVersion` value

## Workspace

- Bump dev depends

# 3.0.2

## Core

- Added new `AudioDownloadType` enum values:

  - `WEB_ABR`
  - `WEB_SABR`
  - `WEB_MSE_PROXY`
  - `EMPTY_PLUG`

## Shared

- Improved Yandex protobuf schema
- Added `chromiumRevision` value
- Bump `componentVersion` value

## Workspace

- Added autobump `chromiumRevision` on `componentVersion` update

# 3.0.1

## Ext

- Fixed TelegramK selector

# 3.0.0

> [!CAUTION]
> BREAKING CHANGES

This release contains **many breaking changes**, including a complete rewrite of the `VOTClient` class. The new architecture is based on separate `Providers`, allowing for easier extension and customization. Additionally, the `vot-backend` support is being dropped.

## Shared across of Core, Node, Ext

- [!] Drop `vot-backend` provider support. Now, lib will try to translate `.m3u8` files directly
- [!] Drop `incestflix` service support
- [!] Reworked logic of `VOTClient` class. Now, all logic based in separated `Providers` and you can easy add your own provider for any service
- [!] Removed `VOTWorkerClient` class. Use `VOTClient` with `provider: VOTWorkerProvider` instead
- [!] Removed `MinimalClient` class
- [!] Now, only `translateVideo`, `translateStream` and `getSubtitles` available as public methods in `VOTClient`. All other specific methods moved to `Providers` and you can use them directly from provider instance, e.g. `client.provider.translateVideoCache(...)`
- [!] Drop built-in typebox types
- Added support for Wistia Embed (`https://fast.wistia.net/embed/iframe/XXX`)
- Fixed Vimeo embed with `app_id` query param
- Fixed missing `extraOpts` field in retry request `translateVideo` after AUDIO_REQUESTED
- Improved raw `.mp3` / `.webm` link matching (fixed [voice-over-translation#1384](https://github.com/ilyhalight/voice-over-translation/issues/1384))

## Shared

- [!] Reworked logic of `fetchWithTimeout` to use modern AbortSignal API instead of timeouts
- Bump `componentVersion` value and `sec-ch-ua-full-version-list` header

## Workspace

- Bump dev depends

\* this version also available as 2.5.0 in npm registry (my mistake)

# 2.4.20

## Shared

- Fixed invalid `loggerLevel` type in config

# 2.4.19

## Ext

- Moved and refactored `getHeight` from nested function inside `getVideoData` to a method on `JWPlayerHelper`

## Node

- Bump `undici` depends to `8.x`

## Shared

- Now, config uses `satisfies ConfigSchema` instead of `as ConfigSchema`
- Bump `componentVersion` value and `sec-ch-ua-full-version-list` header
- Bump `ts-proto` dev depends

## Workspace

- Bump depends
- Migrated to Typescript 6.x
- Migrated `biome` -> `oxfmt`

# 2.4.18

Maintenance release with updated YaBrowser metadata and video language cache protobuf support.

## Core

- Added protobuf encode/decode helpers for video language cache requests and responses

## Shared

- Added `VideoLangCacheRequest` and `VideoLangCacheResponse` protobuf messages and generated bindings
- Updated `userAgent`, `componentVersion`, and browser security headers for Chromium 148 / YaBrowser 26.6

## Workspace

- Updated dev dependencies and lockfile
- Migrated doc examples to `typedoc-plugin-include-example` v3
- Added `AGENTS.md`

# 2.4.17

## Ext

- Separated YouTube embed handling from regular watch URLs
- Refined VK URL normalization to use path-based video and clip routes instead of `video?z=` rewriting
- Updated site match rules and selectors for VK, Dzen, and Kodik
- Archive.org now returns direct download URLs and translation hints
- Reddit now resolves videos through the API and DASH audio manifests instead of DOM scraping
- Odysee, Coursehunter-like, and DataCamp parsing were tightened for more reliable canonical URLs and media extraction

## Node

- Mirrored VK normalization and Kodik matcher updates in the runtime package
- Removed special VK URL rebuilding from `videoData` normalization

## Shared

- Updated runtime config to the new media proxy, browser UA, and component version
- Removed the shared VK URL builder utility

## Tests

- Updated `videoData` coverage for VK and Kodik URL normalization changes

# 2.4.16

## Ext

- Added support for PreserveTube (`preservetube.com`)
- Added support for Jove (`app.jove.com`, `www.jove.com`)
- Added support for DataCamp (`datacamp.com`, `campus.datacamp.com`, `projector.datacamp.com`)
- Added support for Mediafile (`mediafile.cc`)
- Improved YouTube URL normalization for `youtu.be`, hash-based TV/share routes, and embedded player URLs
- Added Dailymotion video-id resolution for embedded iframe flows via `postMessage`
- Improved Udemy lecture ID extraction for `/lecture/view/` URLs and `lectureId` / `lecture_id` query params
- Expanded player detection for Flowplayer, Rumble, Coursehunter-like sites, and related selectors

## Node

- Added support for PreserveTube (`preservetube.com`) and Jove (`app.jove.com`, `www.jove.com`)
- Improved YouTube URL normalization for `youtu.be` and hash-based TV/share routes
- Normalized Vimeo subtitle URLs using proper relative URL resolution

## Core

- Added new `VideoService` values: `preservetube`, `jove`

## Shared

- Updated runtime config

# 2.4.15

## Ext

- Added support BunnyStream (`video.bunnycdn.com`, `iframe.mediadelivery.net`, `*.b-cdn.net`)
- Added `BunnyStreamHelper` and direct video-id URL handling for BunnyStream
- Refactored Dailymotion video ID extraction from URL (`dai.ly`, `/video/`, `/player/`, `video` query param)
- Improved selectors for Video.js, VK and Dzen players
- Expanded Olympics Replay URL matching to support extra path segments
- Improved Peertube ID normalization to canonical `/videos/watch/<id>` format
- Improved Weibo ID extraction for wrapped `/newlogin` URLs and `layerid` fallback
- Reworked Udemy extraction (`view_html` parsing, output/stream/download candidates, quality prioritization and subtitle locale handling)
- Improved Vimeo URL normalization and fallback data handling for public/private IDs

## Node

- Added support BunnyStream (`video.bunnycdn.com`, `iframe.mediadelivery.net`, `*.b-cdn.net`)
- Added `BunnyStreamHelper` and direct video-id URL handling for BunnyStream
- Expanded Olympics Replay URL matching to support extra path segments
- Improved Weibo ID extraction for wrapped `/newlogin` URLs and `layerid` fallback

## Core

- Added new `VideoService` value: `bunnystream`

## Shared

- Updated `buildVkVideoUrl` canonicalization to `https://vk.com/video?z=...` with preserved `list` and `access_key` params

# 2.4.14

## Ext

- Added support ZDF, NicoNico, XHamster, SpankBang, Rule34Video, Picarto and Olympics Replay
- Improved VK handling (video ID parsing and canonical URL generation)
- Fixed Dailymotion video ID extraction for embedded players

## Node

- Added support ZDF, NicoNico, XHamster, SpankBang, Rule34Video, Picarto and Olympics Replay
- Improved URL normalization for Dailymotion, VK, YouTube, Peertube and ZDF
- Improved fetch agent header stripping safety for Undici dispatcher options

## Core

- Added new `VideoService` values: `niconico`, `zdf`, `xhamster`, `spankbang`, `rule34video`, `picarto`, `olympics_replay`
- Added typed service match API (`ServiceMatch`, `ServiceMatchRule`) for `ServiceConf.match`
- Removed legacy `poketube` and `ricktube` service entries

## Shared

- Added `buildVkVideoUrl` utility and used canonical VK URLs with preserved access params
- Improved `fetchWithTimeout` (signal forwarding, controlled timeout aborts and no-timeout fast path)
- Updated alternative mirror lists for Invidious, Piped and Peertube
- Updated browser UA/sec headers and component metadata

## Workspace

- Added `@biomejs/biome` to dev dependencies
- Removed `oxlint` and `.oxlintrc.json`, switched `lint` script to Biome

# 2.4.13

## Ext

- Fixed video extraction logic for Reddit, Udemy, VideoJS
- Fixed VK selector
- Improved robustness in VideoJS player detection and subtitle extraction.

# 2.4.12

## Ext

- Fix getVideoId on some vimeo link

## Shared

- Bump component version

# 2.4.11

## Core

- Added support set `firstRequest` in `extraOpts` for `translateVideo` method

## Shared

- Updated `VideoTranslationResponse` protobuf schema

## Workspace

- Bump depends

# 2.4.10

## Ext

- Added ignore metadata files from VideoJS subtitles
- Added support `learn-dev.` and `learn-staging.` subdomains for DeeplearningAI
- Added support Netacad
- Added methods to get PO Token for YouTube

## Workspace

- Bump oxlint to 1.0.0
- Removed eslint

# 2.4.9

## Ext

- Added missed field `eventSelector` for `ServiceConf` type
- Added support DeeplearningAI

## Core

- Added support lively voice for vot-backend api (provider `yandex_lively` or autoset by `extraOpts.useLivelyVoice` in `translateVideo` method)

## Shared

- Bump component version
- Updated Chromium version in browser secure headers

# 2.4.8

## Ext

- Added support for Oracle Learn

## Workspace

- Migrated from `prettier` to `biome`
- Migrated from `husky` to `lefthook`
- Removed `eslint-oxlint-plugin`

# 2.4.7

## Ext

- Fixed 9GAG

## Shared

- Bump component version

## Workspace

- Added example to translateVideo with temp url without subtitles
- Moved Oxlint config to `.oxlintrc.json` file
- Bump depends

# 2.4.6

## Ext

- Fixed yandex disk `/client/disk` if file contains whitespaces

# 2.4.5

## Ext

- Added typings for `video` field in getVideoData options

## Core

- Added support custom initial type for GetVideoDataOpts
- Replaced language field type `ResponseLang` to `string` in BaseHelper
- Added BaseHelperInterface type as base for implementations

## Shared

- Bump component version

# 2.4.4

## Core

- Added support authorization with [OAuth token](https://oauth.yandex.ru) to use `useLivelyVoice` feature

```ts
new VOTClient({
  apiToken: "YOUR_OAUTH",
});
```

# 2.4.3

## Ext

- Added proxy video url for coursehunter
- Added typings `loadVideoById`, `pauseVideo` and `mute` methods for Youtube `PlayerElement`

## Node

- Added proxy video url for coursehunter

## Core

- Updated possible values for AudioDownloadType
- (!) Updated `VOTClient.requestVtransAudio` params
- Removed protected from `requestVtransFailAudio` client method

## Shared

- Updated `VideoTranslationCache` protobuf schema
- Updated `ChunkAudioObject` protobuf schema.

  Added separated `PartialAudioBufferObject` schema for `ChunkAudioObject` (field changes: `fileId` (string) -> `chunkId` (int32))

  `unknown0` renamed to `version`

- Updated component version
- Updated sec headers

## Workspace

- Updated getActualVersion (component version) script
- Bump depends

# 2.4.2

## Ext

- Added support Telegram Web K (`https://web.telegram.org/k/`, supports only public channels)

## Node

- Added support Telegram (`t.me`, supports only public channels)

# 2.4.1

## Core, Ext, Node

- Added support get video translation cache (`translateVideoCache`)
- [!] Renamed `useNewModel` to `useLivelyVoice` in translateVideo extraOpts
- Now `uselivelyVoice` is false by default, because it requires `Session_id` cookie in headers

## Shared

- Added TranslateVideoCache request/response to protobuf
- [!] Renamed `useNewModel` to `useLivelyVoice` in protobuf
- Renamed `unknown1` to `isLivelyVoice` in VideoTranslation protobuf request
- Updated component version to `25.4.x`

# 2.4.0

## Ext

- Added export VideoService as enum (earlier only as type)
- Added support custom VideoService type for VOTClient
- Added support unlisted embed and groups/channels/album/showcase videos for Vimeo
- Fixed invalid VideoService type in videoData property
- Fixed `/client/disk` for Yandex Disk
- Fixed Kodik decrypt url
- Replaced disable eslint rules to declare global for global vars from page
- Fixed Vimeo bug where getVideoData didn’t retrieve the correct data for private players when extraInfo was disabled.
- Rework getVideoId for Vimeo Helper

## Node

- Added export VideoService as enum (earlier only as type)
- Added support custom VideoService type for VOTClient
- Added support unlisted embed and groups/channels/album/showcase videos for Vimeo
- Fixed Kodik decrypt url
- Fixed Vimeo bug where getVideoData didn’t retrieve the correct data for private players when extraInfo was disabled.
- Rework getVideoId for Vimeo Helper

## Core

- Added support custom VideoService type for VOTClient

```ts
import VOTClient from "@vot.js/node";

// enum
enum CustomVideoService {
  example = "example",
  test = "test",
}
const client = new VOTClient<CustomVideoService>();
await client.translateVideo({
  videoData: {
    url: "https://example.com/123",
    host: CustomVideoService.example,
    videoId: "123",
  },
});

// literal union
type OtherVideoService = "example" | "test";
const otherClient = new VOTClient<OtherVideoService>();
await otherClient.translateVideo({
  videoData: {
    url: "https://example.com/123",
    host: "test",
    videoId: "123",
  },
});
```

- Removed `"X-Use-Snake-Case": "Yes"` for VOT Backend

## Shared

- Bump component version

## Workspace

- Disabled update proto file in Github Actions build
- Updated PornTN test url
- Updated Vimeo test urls
- Replaced bun spawn `pretty-quick` to `prettier` in `update:config` script
- Bump depends

# 2.3.12

Now RapidCloud use wasm and fake file types for video player... no comments

## Ext

- Added support IMDb
- Removed broken 9AnimeTV (RapidCloud)

## Node

- Added support IMDb
- Removed broken 9AnimeTV (RapidCloud)

# 2.3.11

## Ext

- Added support `/videos/VIDEO_ID` with Global IGN (`www.ign.com`)
- Fixed some GetVideoId for some VK videos

## Node

- Added support `/videos/VIDEO_ID` with Global IGN (`www.ign.com`)
- Fixed Regional IGN
- Fixed some GetVideoId for some VK videos

## Shared

- Added IGN types

# 2.3.10

## Ext

- Added support Bunkr

## Node

- Added support Bunkr

# 2.3.9

## Ext

- Added support IGN

## Node

- Added support IGN

# 2.3.8

## Ext

- Enabled bypass CSP for Loom

## Workspace

- Bump depends

# 2.3.7

## Node

- Fix Kodik
- Added support `.org` tld for PornHub
- Added support `uv`, `episode`, `season`, `serial` video type for Kodik

## Ext

- Fix Kodik
- Added support `.org` tld for PornHub
- Added support `uv`, `episode`, `season`, `serial` video type for Kodik
- Removed extra request for Kodik

## Shared

- Updated Kodik types

# 2.3.6

## Ext

- Fixed invalid isErrorData check in Udemy helper

# 2.3.5

## Ext, Node, Core

- Added support ThisVid

## Shared

- Updated Yandex protobuf

## Workspace

- Bump depends

# 2.3.4

## Ext

- Added support Kickstarter
- Some type improves in CoursehunterLike and Odysee helpers

## Shared

- Added support detect VTT subs with text after WEBVTT word on first line (e.g. `WEBVTT -- English`)

## Workspace

- Bump depends

# 2.3.3

## Ext

- Added support /d/VIDEO_ID for Yandex Disk

## Node

- Added support /d/VIDEO_ID for Yandex Disk

## Workspace

- Bump depends

# 2.3.2

## Ext

- Removed extra YT Shorts service instead of this we use more stable YT Mobile service

# 2.3.1

## Ext

- Added error handling for Udemy helper
- Updated YT shorts selector & match logic

## Shared

- Added Udemy data error type

# 2.3.0

## Core

- Added support get subtitles for m3u8 urls with VOTBackend
- (!) Removed "unknown" fields from get subtitles yandex response. It needs for unified response with VOTBackend
- VOTBackend `/translate` migrated to snake_case body style

## Workspace

- Bump depends

# 2.2.6

## Shared

- Updated Ya component version
- Updated Ya user agent and sec-ua-\* headers

## Workspace

- Rewritted typebox generation logic with `@toil/typebox-genx`

# 2.2.5

## Ext

- Added support last VOD on user offline page for Twitch
- Added support getVideoData for Twitch
- Added getVideoId for Twitch live stream

# 2.2.4

## Shared

- Fix invalid token name for `Ya-Summary`
- Removed generating signature header for `Ya-Summary`
- Now body in `getSecYaHeaders` required undefined for `Ya-Summary`

## Workspace

- Bump dev depends

# 2.2.3

## Shared

- Added better typings for getSecYaHeaders function
- Added `SecYaHeader` & `SecYaHeaders` typings

# 2.2.2

## Core

- Set new fields for stream requests

## Shared

- Updated Stream Yandex Protobuf

# 2.2.1

## Ext

- Removed export secure browser headers

## Core

- Small typings improvements

## Shared

- Added export browser secure headers

## Workspace

- Added build without updating proto

# 2.2.0

## Core

> [!CAUTION]
> BREAKING CHANGES! Protobuf export was devided into 2 abstract classes

- Added MinimalClient with only request method and sessions logic for your own logic
- Added export VOTJSError
- (!) Export yandexProtobuf was devided into 2 abstract classes (YandexVOTProtobuf, YandexSessionProtobuf)
- (!) Renamed Protobuf methods:
  - `encodeYandexSessionRequest` -> `encodeSessionRequest` (YandexSessionProtobuf)
  - `decodeYandexSessionResponse` -> `decodeSessionResponse` (YandexSessionProtobuf)
- Now VOTClient extends MinimalClient

## Shared

> [!CAUTION]
> BREAKING CHANGES! ProtobufJS replaced to `@bufbuild/protobuf`

- (!) ProtobufJS replaced to `@bufbuild/protobuf`
- Added new values to SecType and to SessionModule
- (dev) ts-proto bumped to 2.6.1

## Workspace

- Bump depends

# 2.1.13

## Core

- Added option to set videoTitle and wasStream to TranslationExtraOpts

## Shared

- Updated Yandex Protobuf

# 2.1.12

## Ext

- Fix YouTube Helper methods for early loading ([voice-over-translation#1055](https://github.com/ilyhalight/voice-over-translation/issues/1055))

# 2.1.11

## Ext

- Added exports from client file
- Added selector for Bitview

## Node

- Added exports from client file
- Added exports VOTProxyAgent to set HTTP/HTTPS proxy for node fetch (wrapper of undici ProxyAgent)
- Fixed get video translations and get subtitles via Node.js (402 error)

## Core

- Added exports from client file

## Shared

- Fixed compatibility with running javascript files via Node.js (renamed autogen `protobufjs/minimal` -> `protobufjs/minimal.js`)

## Workspace

- Bump depends

# 2.1.10

## Ext

- Added support Bitview

## Node

- Added support Bitview

# 2.1.9

## Ext

- Updated Developer EpicGames logic for support multi iframes

## Node

- Added headers for Yandex Disk to try to avoid triggering captcha
- Added use clear link to Yandex Disk /d/ if getVideoData failed

# 2.1.8

## Ext

> [!CAUTION]
> BREAKING CHANGES! Some helpers types have been removed or modified!

- Added shared VideoJS Helper class
- Added Coursera player types
- Added support Coursera lecture preview
- Merged linkedin and coursera types to videojs
- Set getPlayerObject optional for VK Player type
- getDefault methods inside helpers replaced with returnBaseData method
- Now DouyinHelper.getPlayer is static method
- Improved some typings
- Removed linkedin types

## Shared

- Removed Coursera player types

# 2.1.7

## Ext

- Added getVideoData for YouTube
- Added support jsapi embed YouTube

## Core

- Added optional language property to getVideoData options
- Added optional localizedTitle property to VideoData

# 2.1.6

## Ext

- Added default values for `sec-ch-ua` and `sec-ch-ua-full-version-list` headers

## Shared

- Updated Yandex UserAgent

# 2.1.5

## Ext

- Added support RT News (rt.com)
- Added support some new domains for XVideos

## Node

- Added support RT News (rt.com)
- Added support some new domains for XVideos

## Core

- Added RT News service

## Workspace

- Added prettier to dev depends to work properly with the IDEs Auto Formatter

# 2.1.4

## Ext

- Added support all yandex disk tlds
- Added support yandex disk /d/

## Node

- Added support all yandex disk tlds
- Added support yandex disk /d/
- Replaced all `replace("<!DOCTYPE html>", "")` to case insensitive variant

## Shared

- Removed encodeURIComponent for href in proxyMedia

# 2.1.3

## Ext

- Fixed mobile VKVideo

## Workspace

- Updated vot-worker domain in readme
- Removed useless fields from workspace package.json

# 2.1.2

## Ext

- Added getVideoId by player for Douyin

# 2.1.1

## Ext

- Fix client Yandex Disk duration

# 2.1.0

## Ext

> [!WARNING]
> Breaking changes in getVideoId and getVideoData params

- Added support getVideoId for Twitter feed
- Added export Artstation and Loom helper types
- Added param `video` to BaseHelperOpts
- Removed param `video` for `getVideoId` and `getVideoData` funcs

## Workspace

- Update depends

# 2.0.19

## Core

- Fixed default host for VOTWorkerClient

## Shared

- Added `hostWorker` to config

# 2.0.18

## Ext

- Fix Artstation Helper

# 2.0.17

## Ext

- Added support Artstation
- Removed extra unknown type for try/catch in EpicGames helepr

## Node

- Removed extra unknown type for try/catch in EpicGames helepr

## Shared

- Fix detect VTT subs with IDs if ID ends with `\r\n`

# 2.0.16

## Ext

- Enabled needExtraData for Loom

## Shared

- Added support convert VTT subs with IDs

# 2.0.15

## Ext

- Added support Loom
- Fix get video ID for VK Playlist with videoXXXXX_XXXXXXX

## Node

- Added support Loom
- Fix get video ID for VK Playlist with videoXXXXX_XXXXXXX

## Shared

- Added GraphQL placeholder type
- Bannedvideo helper type GraphQLResponse renamed to GetVideoResponse

# 2.0.14

## Ext

- Fix VK Mobile getVideoData
- Added extra checks for global variables from window

# 2.0.13

## Ext

- Change XVideos selector

# 2.0.12

## Ext

- Fixed invalid douyin helper in available helpers

# 2.0.11

## Ext

- Added support Douyin
- Added export linkedin types

# 2.0.10

## Ext

- Changed linkedin subtitles and video url logic
- Added support linkedin logined
- Added linkedin player types

## Node

- Added linkedin types

## Shared

- Removed linkedin types

# 2.0.9

## Ext

- Fix EpicGames helper

## Node

- Fix EpicGames helper

# 2.0.8

## Ext

- Added support Cloudflare Stream

## Node

- Added support Cloudflare Strems

## Core

- Added Cloudflare Stream to VideoService enum

# 2.0.7

## Ext

- Enabled always use getVideoData for VK
- Added support VK Video Playlists

## Node

- Added support VK Video Playlists

## Shared

- Fix detect VTT subtitles type => fix convert VTT subs with multilang metadata

# 2.0.6

## Ext

- Added getVideoData for VK
- Added source param for subtitles in getVideoData

## Node

- Added source param for subtitles in getVideoData

## Core

- Added required source param and optional translatedFromLanguage param for VideoDataSubtitle

# 2.0.5

## Ext

- Fixed OK.ru selector ([voice-over-translation#900](https://github.com/ilyhalight/voice-over-translation/issues/900))

# 2.0.4

## Core

- Added debug log in translateVideoYaImpl function

## Ext (unpublished)

- Added support new VK Video domain (vkvideo.ru)

## Node

- Added support new VK Video domain (vkvideo.ru)

## Workspace

- Bump oxlint depends
- Removed generated code which shouldn't have been originally

# 2.0.3

## All

- Fix @vot.js/\* depends

# 2.0.2

## Shared

- Fix get crypto

# 2.0.1

## All

- Fixed README for all packages

# 2.0.0

In this update, the library logic has been completely redesigned.

**Now, the vot.js package is considered obsolete, and his place was taken by @vot.js/shared, @vot.js/core, @vot.js/node and @vot.js/ext**

## Ext

- Added support Udemy and Coursera (copied from patches from [voice-over-translation](https://github.com/ilyhalight/voice-over-translation) extension)
- Rewrited AppleDeveloper, CoursehunterLike, Dailymotion, GoogleDrive, Incestflix, Kodik, Linkedin, 9AnimeTV, PornTN, Reddit, Sap, Twitch, Vimeo, Weverse, YandexDisk helpers for better perfomance and compatibility with DOM API (copied from patches from [voice-over-translation](https://github.com/ilyhalight/voice-over-translation) extension)
- The logic used in Node is adapted to work in the browser extension

## Core

- The range 192.168.x.x has been added to the local address check
- The ability to pass "getVideoDataFn" in VOTOpts has been removed (it hasn't been used for a long time)
- Added description and missing exported functions/variables

## Node

- Protobuf export has been moved to @vot.js/shared
- Helper types export has been moved to @vot.js/shared
- The check of the local address has been moved to @vot.js/core
- Updated examples

## Shared

- Added support for using a string url in proxyMedia
- Added description and missing exported functions/variables

# 1.5.0

- Added support set audio parts to requestVtransAudio
- Added set status value (VideoTranslationStatus) and translationId value to translateVideo response
- Status LONG_WAITING_2 renamed to AUDIO_REQUESTED
- The sending of fail audio with the LONG_WAITING status code has been removed
- Now requestVtransAudio has 3rd required param - audioBuffer
- Updated Yandex Protobuf

# 1.4.1

- Added base64 encoding of url in proxyMedia function

# 1.4.0

- All websites from getVideoID switch/case moved to separated helpers
- Added Dzen support (dzen.ru)
- Added config schema type
- Removed sonarjs eslint plugin

# 1.3.10

- Added the ability to install extra translation options: `forceSourceLang`, `bypassCache`, `useNewModel` (read description before use!)
- Added option to enable using new model voices in some cases ([desc](https://github.com/ilyhalight/voice-over-translation/issues/897))
- Updated Yandex Protobuf

# 1.3.9

- Fixed incorrect generation of Sec-{Vsubs|Vtrans}-Token (#36)
- Yandex Sec headers generation has been combined into the getSecYaHeaders function and moved to secure.ts

# 1.3.8

- Added logging level setting that can be edited using the global configuration
- Package version info moved to config to reduce for the minimum version of nodejs

# 1.3.7

- Now protobufjs is part of dependencies. Previously, it was pulled from ts-proto dependencies, but for some reason, it stopped working

# 1.3.6

- Updated VOT Worker requests logic

# 1.3.5

- Fixed long waiting for translation for new translation requests for YouTube (status = 6)
- Added a blank function for video-translation/audio (now return only empty audio info for continue video translation)
- Updated Yandex Protobuf

# 1.3.4

- Added Incestflix mirrors with https support

# 1.3.3

- Coursehunter and Coursetrain logic are merged to CoursehunterLike

# 1.3.2

- Added Coursetrain support (coursetrain.net)
- Added Ricktube support (ricktube.ru)
- Added Incestflix support (incestflix.com)
- Added PornTN support (porntn.com) (maybe doesn't work, now site on Maintenance)
- Getting video ID for `yandexdisk`, `vk` and `trovo` has been moved in a separate helpers

# 1.3.1

- Improved the work of constructing links to private videos for vimeo embed

# 1.3.0

> [!CAUTION]
> After the update, if you patch files or use the Video Helper class you need to migrate to the new logic of working with VideoHelper

- Reworked logic of VideoHelper to improve typing. Now, to get a helper, you need to create an instance of VideoHelper and call the getHelper method with the necessary service
- Added additional params to getVideoData and getVideoId
- Added info about title, description and subs for Vimeo
- Now, on Vimeo, the id of the embedded video is equal to the regular one if it's public
- Added fetch error handling for some video helpers
- Removed app_id query param for Vimeo (Maybe no more is needed)
- Fixed match Linkedin domain without `www.`

# 1.2.9

- Added support Watchporn.to embed
- Fix Watchporn.to getVideoId
- Fix Kick getVideoData for new format of videos and clips

# 1.2.8

- Fix Kick getVideoId for new format of videos and clips

# 1.2.7

- Added support Linkedin learning
- Added support raw `.webm` links
- Added support Watchporn.to
- Added support Sap `/learning-journeys` path

# 1.2.6

- Fix VTT/SRT converter for work with invalid lines type

# 1.2.5

- Added isAutoGenerated field for some websites subtitles
- Added Sap Learning support (learning.sap.com)

# 1.2.4

- Fix VTT/SRT converter for work with subtitles that have stylization

# 1.2.3

- Fix VTT/SRT converter for subtitles with CRLF ending
- Fix VTT/SRT converter for work with multi-line paragraphs

# 1.2.2

- Fix 9animetv set hash filename as subtitles language

# 1.2.1

- Removed export `convertSubsToJSON` function

# 1.2.0

- Added normalize lang function
- Added convert string time to ms function (e.g. 00:06:16,460 --> 376460)
- Added get internal video subtitles from EpicGames and 9AnimeTV
- Function `convertToStrTime` now accepts milliseconds instead of seconds, also added extra timestamp delimiter argument
- Improved typings for all GetVideoData helpers
- Fixed an inaccuracy due to which milliseconds were incorrectly converted to a string in `convertToStrTime` function ([vot-cli#37](https://github.com/FOSWLY/vot-cli/pull/37#discussion_r1694870105))
- Fixed VTT timestamp delimiter
- Added new subtitles convert directions:

  - `SRT -> JSON`;
  - `SRT -> VTT`;
  - `VTT -> JSON`;
  - `VTT -> SRT`;

- Renamed function `convertToSrtTimeFormat` -> `convertToStrTime`
- Fix a typo that turned `SubtitlesData` into `SubtitlesDate`

# 1.1.0

- Added Odysee support
- Added Coursehunter support
- Fix EpicGames 3 and 5 symbols ids
- Rework VideoHelper logic

Now 1 helper = 1 file.

some GetVideoId service logic moved to helper file.

`/helpers/index.ts` - concat all helpers in one class.

# 1.0.5

- Added EpicGames support
- Added 9animetv support
- Fix embed Mail.ru videos
- Simplified logic for `/inbox/` and `/bk/` paths of Mail.ru videos

# 1.0.4

- Added support of `/inbox/` and `/bk/` paths for Mail.ru videos

# 1.0.3

- The behavior of the `data` field has been changed in case of a request error, now an error is written to it, if there is one
- Some default types of any have been replaced with unknown
- Removed extra console.log

# 1.0.2

- Added Reddit New & Reddit Old support
- Added more Peertube sites

# 1.0.1

- Added Poketube support

# 1.0.0

- Initial release
