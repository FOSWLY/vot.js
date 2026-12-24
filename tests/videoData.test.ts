import { describe, expect, test } from "bun:test";
import { getVideoData } from "../packages/node/src/utils/videoData";
import type { FetchFunction } from "../packages/core/src/types/providers/base";
import config from "../packages/shared/src/data/config";
import { fetchWithTimeout } from "../packages/shared/src/utils/utils";

// de.ign.com returns 403 in Russia and maybe in some other countries
const proxied = Bun.env.HTTP_PROXY ?? Bun.env.HTTPS_PROXY;

const fetchWithProxy = (
  url: string | URL | Request,
  options: Record<string, any> = {
    headers: {
      "User-Agent": config.userAgent,
    },
    proxy: proxied,
  },
) => {
  return fetchWithTimeout(url, options);
};

const normalize = async (url: string, referer?: string) => {
  const data = await getVideoData(url, { referer, fetchFn: fetchWithProxy });
  // console.log(data);
  return data?.url;
};

const unproxy = (url?: string) => {
  if (!url) {
    return url;
  }

  const encoded = new URL(url).searchParams.get("url");
  return encoded ? atob(encoded) : url;
};

describe("youtube", () => {
  const expected = "https://youtu.be/LK6nLR1bzpI";

  test("short", async () => {
    expect(await normalize(expected)).toEqual(expected);
  });
  test("normal", async () => {
    expect(await normalize("https://youtube.com/watch?v=LK6nLR1bzpI")).toEqual(
      expected,
    );
  });
  test("normal + queries", async () => {
    expect(
      await normalize(
        "https://youtube.com/watch?v=LK6nLR1bzpI&list=dfgfdgwd&index=8",
      ),
    ).toEqual(expected);
  });
  test("embed", async () => {
    expect(await normalize("https://youtube.com/embed/LK6nLR1bzpI")).toEqual(
      expected,
    );
  });
  test("mobile", async () => {
    expect(
      await normalize("https://m.youtube.com/watch?v=LK6nLR1bzpI"),
    ).toEqual(expected);
  });
  test("tv hash route", async () => {
    expect(
      await normalize("https://www.youtube.com/tv#/watch?v=LK6nLR1bzpI"),
    ).toEqual(expected);
  });
  test("invidious", async () => {
    expect(await normalize("https://yewtu.be/watch?v=LK6nLR1bzpI")).toEqual(
      expected,
    );
  });
  test("piped", async () => {
    expect(await normalize("https://piped.video/watch?v=LK6nLR1bzpI")).toEqual(
      expected,
    );
  });
  test("preservetube", async () => {
    expect(
      await normalize("https://preservetube.com/watch?v=LK6nLR1bzpI"),
    ).toEqual("https://preservetube.com/watch?v=LK6nLR1bzpI");
  });
});

describe("vk", () => {
  const expected = "https://vk.com/video-197217619_456239151";
  test("video", async () => {
    expect(await normalize(expected)).toEqual(expected);
  });
  test("video with channel/group", async () => {
    expect(
      await normalize(
        "https://vk.com//video/@hololivepics?z=video-197217619_456239151",
      ),
    ).toEqual(expected);
  });
  test("video short", async () => {
    expect(
      await normalize("https://vk.com//video-197217619_456239151"),
    ).toEqual(expected);
  });
  test("video playlist", async () => {
    expect(
      await normalize(
        "https://vk.com/playlist/-36637441_9/video-36637441_456240372",
      ),
    ).toEqual("https://vk.com/video-36637441_456240372");
  });
  test("with club id", async () => {
    expect(
      await normalize(
        "https://vk.com//videos-77521?z=video-77521_162222515%2Fclub77521",
      ),
    ).toEqual("https://vk.com/video-77521_162222515");
  });
  test("solid long video id", async () => {
    expect(await normalize("https://vk.com/video1036523373_456239034")).toEqual(
      "https://vk.com/video1036523373_456239034",
    );
  });
  test("embed", async () => {
    expect(
      await normalize(
        "https://vk.com//video_ext.php?oid=-77521&id=162222515&hash=87b046504ccd8bfa",
      ),
    ).toEqual("https://vk.com/video-77521_162222515");
  });
  test("clips", async () => {
    expect(
      await normalize(
        "https://vk.com//clips-74006511?z=clip-74006511_456247211",
      ),
    ).toEqual("https://vk.com/clip-74006511_456247211");
  });
  test("solid clip id", async () => {
    expect(await normalize("https://vk.com//clip30014565_456240946")).toEqual(
      "https://vk.com/clip30014565_456240946",
    );
  });
});

test("9gag", async () => {
  const expected = "https://9gag.com/gag/a1mePmP";
  expect(await normalize(expected)).toEqual(expected);
});

describe("twitch", () => {
  const expectedClip =
    "https://twitch.tv/littlemisstina/clip/AnnoyingCallousUdonBibleThump-OjU_BN2egdPWQLhl";
  const expectedVideo = "https://twitch.tv/videos/2161902531";
  describe("clips", () => {
    test("normal", async () => {
      expect(await normalize(expectedClip)).toEqual(expectedClip);
    });
    test("mobile", async () => {
      expect(
        await normalize(
          "https://m.twitch.tv/littlemisstina/clip/AnnoyingCallousUdonBibleThump-OjU_BN2egdPWQLhl",
        ),
      ).toEqual(expectedClip);
    });
    test("clips subdomain", async () => {
      expect(
        await normalize(
          "https://clips.twitch.tv/AnnoyingCallousUdonBibleThump-OjU_BN2egdPWQLhl",
        ),
      ).toEqual(expectedClip);
    });
    test("clips embed", async () => {
      expect(
        await normalize(
          "https://clips.twitch.tv/embed?clip=AnnoyingCallousUdonBibleThump-OjU_BN2egdPWQLhl&parent=ya.ru",
        ),
      ).toEqual(expectedClip);
    });
  });

  describe("videos", () => {
    test("normal", async () => {
      expect(await normalize(expectedVideo)).toEqual(expectedVideo);
    });
    test("mobile", async () => {
      expect(await normalize("https://m.twitch.tv/videos/2161902531")).toEqual(
        expectedVideo,
      );
    });
    test("embed", async () => {
      expect(
        await normalize(
          "https://player.twitch.tv/?video=2161902531&parent=ya.ru",
        ),
      ).toEqual(expectedVideo);
    });
  });
});

describe("tiktok", () => {
  const expected =
    "https://www.tiktok.com/@atpapparel_/video/7060162784562023681";
  test("normal", async () => {
    expect(await normalize(expected)).toEqual(expected);
  });
  test("proxitok", async () => {
    expect(
      await normalize(
        "https://proxitok.pabloferreiro.es/@atpapparel_/video/7060162784562023681?lang=en&t=1717455050396",
      ),
    ).toEqual(expected);
  });
});

describe("vimeo", () => {
  const expected = "https://vimeo.com/1074816435";
  const expectedUnlisted = "https://vimeo.com/1074813550/af636e7a9d";
  const expectededEmbedWithAppId = "https://player.vimeo.com/video/783022286";
  test("public", async () => {
    expect(await normalize(expected)).toEqual(expected);
  });
  test("public www", async () => {
    expect(await normalize("https://www.vimeo.com/1074816435")).toEqual(
      expected,
    );
  });
  test("unlisted", async () => {
    expect(await normalize(expectedUnlisted)).toEqual(expectedUnlisted);
  });
  test("embed", async () => {
    expect(
      await normalize("https://player.vimeo.com/video/1074816435"),
    ).toEqual(expected);
  });
  test("embed with app_id", async () => {
    expect(
      await normalize(`${expectededEmbedWithAppId}?autoplay=1&app_id=122963`),
    ).toEqual(expectededEmbedWithAppId);
  });
  test("embed without video prefix", async () => {
    expect(await normalize("https://player.vimeo.com/1074816435")).toBeOneOf([
      expected,
      "https://player.vimeo.com/video/1074816435",
    ]);
  });
  test("embed trailing slash", async () => {
    expect(
      await normalize("https://player.vimeo.com/video/1074816435/"),
    ).toEqual(expected);
  });
  test("embed unlisted", async () => {
    const expected = "https://player.vimeo.com/video/1074813550?h=af636e7a9d";
    expect(await normalize(expected)).toEqual(expectedUnlisted);
  });
  test("embed hidden", async () => {
    const expected = "https://player.vimeo.com/video/722299957";
    expect(await normalize(expected, "https://leetcode.com/")).toEqual(
      expected,
    );
  });
  test("embed hidden 2", async () => {
    const expected = "https://player.vimeo.com/video/994752187";
    expect(await normalize(expected, "https://laracasts.com/")).toEqual(
      expected,
    );
  });
  test("embed hidden trailing slash", async () => {
    const expected = "https://player.vimeo.com/video/722299957";
    expect(await normalize(`${expected}/`, "https://leetcode.com/")).toEqual(
      expected,
    );
  });
  test("channels video", async () => {
    expect(
      await normalize("https://vimeo.com/channels/keypeele/75629013"),
    ).toEqual("https://vimeo.com/75629013");
  });
  test("groups video", async () => {
    expect(
      await normalize("https://vimeo.com/groups/travelhd/videos/22439234"),
    ).toBeOneOf([
      "https://vimeo.com/terjes/themountain",
      "https://vimeo.com/22439234",
    ]);
  });
  test("album video", async () => {
    expect(
      await normalize("https://vimeo.com/album/2632481/video/79010983"),
    ).toEqual("https://vimeo.com/79010983");
  });
  test("showcase video", async () => {
    expect(
      await normalize("https://vimeo.com/showcase/2632481/video/79010983"),
    ).toEqual("https://vimeo.com/79010983");
  });
});

describe("xvideos", () => {
  const pathname = "video.iulmvlvbaff/_";
  const expected = `https://www.xvideos.com/${pathname}`;
  test("normal", async () => {
    expect(await normalize(expected)).toEqual(expected);
  });
  test("xv-ru", async () => {
    expect(await normalize(`https://xv-ru.com/${pathname}`)).toEqual(expected);
  });
  test("xvideos-ar", async () => {
    expect(await normalize(`https://xvideos-ar.com/${pathname}`)).toEqual(
      expected,
    );
  });
  test("xvideos with numbers", async () => {
    expect(await normalize(`https://xvideos005.com/${pathname}`)).toEqual(
      expected,
    );
  });
});

describe("xhamster", () => {
  test("videos", async () => {
    const expected =
      "https://xhamster.com/videos/femaleagent-shy-beauty-takes-the-bait-1509445";
    expect(await normalize(expected)).toEqual(expected);
  });
});

describe("spankbang", () => {
  test("video", async () => {
    const expected = "https://spankbang.com/56b3d/video/the+slut+maker+hmv";
    expect(await normalize(expected)).toEqual(expected);
  });

  test("embed", async () => {
    expect(await normalize("https://m.spankbang.com/56b3d/embed")).toEqual(
      "https://spankbang.com/56b3d/embed",
    );
  });

  test("playlist", async () => {
    expect(
      await normalize(
        "https://spankbang.com/2v7ik-7ecbgu/playlist/latina+booty",
      ),
    ).toEqual("https://spankbang.com/2v7ik-7ecbgu/playlist/latina+booty");
  });
});

describe("rule34video", () => {
  test("video", async () => {
    expect(
      await normalize(
        "https://rule34video.com/video/3065157/shot-it-mmd-hmv/?from=feed",
      ),
    ).toEqual("https://rule34video.com/video/3065157/shot-it-mmd-hmv/");
  });

  test("videos", async () => {
    expect(
      await normalize(
        "https://rule34video.com/videos/3065296/lara-in-trouble-ep-7-wildeerstudio/",
      ),
    ).toEqual(
      "https://rule34video.com/video/3065296/lara-in-trouble-ep-7-wildeerstudio/",
    );
  });
});

describe("picarto", () => {
  test("live", async () => {
    expect(await normalize("https://picarto.tv/Setz")).toEqual(
      "https://picarto.tv/Setz",
    );
  });

  test("vod", async () => {
    expect(
      await normalize("https://picarto.tv/ArtofZod/videos/771008"),
    ).toEqual("https://picarto.tv/ArtofZod/videos/771008");
  });
});

describe("olympics replay", () => {
  test("replay", async () => {
    expect(
      await normalize(
        "https://olympics.com/fr/replay/men-s-109kg-group-a-weightlifting-tokyo-2020-replays?query=1",
      ),
    ).toEqual(
      "https://olympics.com/fr/replay/men-s-109kg-group-a-weightlifting-tokyo-2020-replays",
    );
  });

  test("original series", async () => {
    expect(
      await normalize(
        "https://olympics.com/en/original-series/episode/b-boys-and-b-girls-take-the-spotlight-breaking-life-road-to-paris-2024",
      ),
    ).toEqual(
      "https://olympics.com/en/original-series/episode/b-boys-and-b-girls-take-the-spotlight-breaking-life-road-to-paris-2024",
    );
  });
});

describe("pornhub", () => {
  const expected =
    "https://rt.pornhub.com/view_video.php?viewkey=63fbab152b987";
  const embedUrl = "https://rt.pornhub.com/embed/63fbab152b987";

  test("normal (tld .com)", async () => {
    expect(await normalize(expected)).toEqual(expected);
  });
  test("normal (tld .org)", async () => {
    expect(
      await normalize(expected.replace("pornhub.com", "pornhub.org")),
    ).toEqual(expected);
  });
  test("embed (tld .com)", async () => {
    expect(await normalize(embedUrl)).toEqual(expected);
  });
  test("embed (tld .org)", async () => {
    expect(
      await normalize(embedUrl.replace("pornhub.com", "pornhub.org")),
    ).toEqual(expected);
  });
});

describe("twitter", () => {
  const expected = "https://twitter.com/i/status/1764435177265074440";
  test("normal", async () => {
    expect(await normalize(expected)).toEqual(expected);
  });

  test("normal (x.com)", async () => {
    expect(await normalize(expected.replace("twitter.com", "x.com"))).toEqual(
      expected,
    );
  });

  test("with channel", async () => {
    expect(
      await normalize(
        "https://twitter.com/morganmillipede/status/1764435177265074440",
      ),
    ).toEqual(expected);
  });
});

test("rumble", async () => {
  const expected =
    "https://rumble.com/v4x6daq-the-maldives-of-thailandkhao-sok-thailands-best-kept-secret-.html";
  expect(await normalize(expected)).toEqual(expected);
});

describe("facebook", () => {
  test("normal", async () => {
    const expected =
      "https://facebook.com/61555539449269/videos/763712302417182";
    expect(await normalize(expected)).toEqual(expected);
  });
  test("reels", async () => {
    const expected = "https://facebook.com/reel/2477335955735821";
    expect(await normalize(expected)).toEqual(expected);
  });
});

describe("rutube", () => {
  const expected = "https://rutube.ru/video/05cf562327c7c4397294c84343ca0c8a";
  test("normal", async () => {
    expect(await normalize(expected)).toEqual(expected);
  });
  test("embed", async () => {
    expect(
      await normalize(
        "https://rutube.ru/play/embed/05cf562327c7c4397294c84343ca0c8a",
      ),
    ).toEqual(expected);
  });
});

describe("bilibili", () => {
  const expected = "https://www.bilibili.com/video/BV1rw41177Ha";
  const expectedIntlSeries = "https://www.bilibili.tv/play/1043330";
  const expectedIntlEpisode = "https://www.bilibili.tv/play/1043330/14652453";
  const expectedIntlVideo = "https://www.bilibili.tv/video/2041863203";
  test("normal", async () => {
    expect(await normalize(expected)).toEqual(expected);
  });
  test("embed", async () => {
    expect(
      await normalize(
        "https://player.bilibili.com/player.html?isOutside=true&aid=326463122&bvid=BV1rw41177Ha&cid=1411046954&p=1",
      ),
    ).toEqual(expected);
  });
  test("bangumi", async () => {
    const expectedBangumi = "https://www.bilibili.com/bangumi/play/ep277052";
    expect(await normalize(expectedBangumi)).toEqual(expectedBangumi);
  });
  test("intl series with locale", async () => {
    expect(await normalize("https://www.bilibili.tv/en/play/1043330")).toEqual(
      expectedIntlSeries,
    );
  });
  test("intl episode with locale", async () => {
    expect(
      await normalize("https://www.bilibili.tv/en/play/1043330/14652453"),
    ).toEqual(expectedIntlEpisode);
  });
  test("intl video with locale", async () => {
    expect(
      await normalize("https://www.bilibili.tv/en/video/2041863203"),
    ).toEqual(expectedIntlVideo);
  });
  test("intl mobile domain", async () => {
    expect(await normalize("https://m.bilibili.tv/en/play/1043330")).toEqual(
      expectedIntlSeries,
    );
  });
  test("intl bare domain", async () => {
    expect(await normalize("https://bilibili.tv/en/play/1043330")).toEqual(
      expectedIntlSeries,
    );
  });
});

describe("mail.ru", () => {
  const expected = "https://my.mail.ru/v/thisishorosho_tv/video/22/1251.html";
  test("normal", async () => {
    expect(await normalize(expected)).toEqual(expected);
  });
  test("embed", async () => {
    expect(
      await normalize("https://my.mail.ru/video/embed/-15860145993022237"),
    ).toEqual(expected);
  });
});

describe("bitchute", () => {
  const expected = "https://www.bitchute.com/video/Jg05UmA6vEI";
  test("normal", async () => {
    expect(await normalize(expected)).toEqual(expected);
  });
  test("embed", async () => {
    expect(
      await normalize("https://www.bitchute.com/embed/Jg05UmA6vEI/"),
    ).toEqual(expected);
  });
});

describe("eporner", async () => {
  const expected = "https://www.eporner.com/embed/XXXXXXXXXXX";

  test("normal", async () => {
    expect(
      await normalize(
        "https://www.eporner.com/video-XXXXXXXXX/isdfsd-dfjsdfjsdf-dsfsdf-dsfsda-dsad-ddsd",
      ),
    ).toEqual(expected);
  });
  test("embed", async () => {
    expect(await normalize(expected)).toEqual(expected);
  });
});

describe("peertube", () => {
  test("tube.shanti.cafe", async () => {
    const expected =
      "https://tube.shanti.cafe/videos/watch/pf94VxeC9H7CtV9MYyJeLU";
    expect(await normalize(expected)).toEqual(expected);
  });

  test("tube.shanti.cafe short", async () => {
    const expected =
      "https://tube.shanti.cafe/videos/watch/pf94VxeC9H7CtV9MYyJeLU";
    expect(
      await normalize("https://tube.shanti.cafe/w/pf94VxeC9H7CtV9MYyJeLU"),
    ).toEqual(expected);
  });

  test("dalek.zone", async () => {
    const expected = "https://dalek.zone/videos/watch/pf94VxeC9H7CtV9MYyJeLU";
    expect(await normalize(expected)).toEqual(expected);
  });
});

describe("dailymotion", () => {
  const expected = "https://www.dailymotion.com/video/x8rikn3";
  test("normal", async () => {
    expect(
      await normalize("https://www.dailymotion.com/video/x8rikn3"),
    ).toEqual(expected);
  });
  test("short", async () => {
    expect(await normalize("https://dai.ly/x8rikn3")).toEqual(expected);
  });
  test("geo player", async () => {
    expect(
      await normalize(
        "https://geo.dailymotion.com/player/x19jsm.html?video=x8rikn3",
      ),
    ).toEqual(expected);
  });
});

describe("niconico", () => {
  test("watch", async () => {
    expect(await normalize("https://www.nicovideo.jp/watch/sm8628149")).toEqual(
      "https://www.nicovideo.jp/watch/sm8628149",
    );
  });
  test("short", async () => {
    expect(await normalize("https://nico.ms/sm9")).toEqual(
      "https://www.nicovideo.jp/watch/sm9",
    );
  });
});

test("trovo", async () => {
  const expected =
    "https://trovo.live/s/JI9IJIbKA/549786549905?vid=vc-3270835012275231775";
  expect(await normalize(expected)).toEqual(expected);
});

describe("yandex disk", () => {
  const expected = "https://yadi.sk/i/hbqmQQTZAWB8Mw";
  const tlds = [
    "ru",
    "kz",
    "com",
    "com.am",
    "com.ge",
    "com.tr",
    "by",
    "az",
    "co.il",
    "ee",
    "lt",
    "lv",
    "md",
    "net",
    "tj",
    "tm",
    "uz",
  ];

  for (const tld of tlds) {
    test(`normal (tld .${tld})`, async () => {
      expect(
        await normalize(`https://disk.yandex.${tld}/i/hbqmQQTZAWB8Mw`),
      ).toEqual(expected);
    });
  }

  test("short", async () => {
    expect(await normalize(expected)).toEqual(expected);
  });

  test("direct /d/ to file", async () => {
    expect(await normalize("https://disk.yandex.ru/d/XK2xRGsn1UVwDQ")).toEqual(
      "https://yadi.sk/d/XK2xRGsn1UVwDQ",
    );
  });

  test("/d/ -> short", async () => {
    expect(
      await normalize(
        "https://disk.yandex.ru/d/v5S3KvwKt3v7yA/youtube_BpMUCLduj4w_1920x1080_h264.mp4",
      ),
    ).toEqual("https://yadi.sk/i/v4oEo0ctFDGMJw");
  });

  test("/d/ -> mp4", async () => {
    const result = await normalize(
      "https://disk.yandex.ru/d/v5S3KvwKt3v7yA/test/%D0%9D%D0%BE%D0%B2%D0%B0%D1%8F%20%D0%BF%D0%B0%D0%BF%D0%BA%D0%B0/ntcn.mp4",
    );
    try {
      expect(result).toStartWith(
        "https://media-proxy.toil.cc/v1/proxy/video.mp4",
      );
    } catch {
      expect(result).toEqual(
        "https://yadi.sk/d/v5S3KvwKt3v7yA/test/Новая папка/ntcn.mp4",
      );
    }
  });
});

test("ok.ru", async () => {
  const expected = "https://ok.ru/video/8003385887462";
  expect(await normalize(expected)).toEqual(expected);
});

test("googledrive", async () => {
  const expected =
    "https://drive.google.com/file/d/11TuE51IU-M4KN37fZPcLWKfd0qvba1b9";
  expect(await normalize(`${expected}/view`)).toEqual(expected);
});

describe("banned.video", () => {
  const expected = "https://banned.video/embed/vdvcwfn";
  test("normal", async () => {
    expect(
      await normalize(
        "https://banned.video/v/vdvcwfn-unseen-newly-discovered-footage-in-archives-of-ufo-over-mt-carmel-church.html",
      ),
    ).toInclude(expected);
  });
  test("embed", async () => {
    expect(await normalize(expected)).toInclude(expected);
  });
});

describe("weverse", () => {
  const expected = ".akamaized.net/c/read/v2/VOD_ALPHA/";
  test("media", async () => {
    expect(
      await normalize("https://weverse.io/redvelvet/media/4-139332911"),
    ).toInclude(expected);
  });
  test("finished live", async () => {
    expect(
      await normalize("https://weverse.io/aespa/live/3-142049908"),
    ).toInclude(expected);
  });
});

describe("weibo", () => {
  test("profile post", async () => {
    const expected = "https://weibo.com/7827771738/N4xlMvjhI";
    expect(await normalize(expected)).toEqual(expected);
  });

  test("profile post with www + query", async () => {
    const expected = "https://weibo.com/7827771738/N4xlMvjhI";
    expect(
      await normalize(`${expected.replace("https://", "https://www.")}?foo=1`),
    ).toEqual(expected);
  });

  test("tv show", async () => {
    const expected = "https://weibo.com/tv/show/1034:4797699866951785";
    expect(await normalize(`${expected}?from=old_pc_videoshow`)).toEqual(
      expected,
    );
  });

  test("video.weibo.com", async () => {
    expect(
      await normalize("https://video.weibo.com/show?fid=1034:4967272104787984"),
    ).toEqual("https://weibo.com/tv/show/1034:4967272104787984");
  });

  test("mid link", async () => {
    const expected = "https://weibo.com/0/4224132150961381";
    expect(await normalize(expected)).toEqual(expected);
  });
});

test("newgrounds", async () => {
  const expected = "https://www.newgrounds.com/portal/view/932993";
  expect(await normalize(expected)).toEqual(expected);
});

test("egghead", async () => {
  const expected =
    "https://egghead.io/lessons/javascript-find-items-from-the-end-of-the-javascript-array-using-at-findlast-and-findlastindex";
  expect(await normalize(expected)).toEqual(expected);
});

test("youku", async () => {
  const expected = "https://v.youku.com/v_show/id_XNTk1MDg3MzE2MA==";
  expect(
    await normalize(
      `${expected}.html?spm=a2hja.14919748_WEBHOME_NEW.drawer2.d_zj1_1&s=fabd799ef8f546219853&scm=20140719.rcmd.35027.show_fabd799ef8f546219853&s=fabd799ef8f546219853`,
    ),
  ).toEqual(expected);
});

describe("custom", () => {
  test(".mp4", async () => {
    const expected = "https://s3.toil.cc/vot/video.mp4";
    expect(await normalize(expected)).toEqual(expected);
  });
  test(".webm", async () => {
    const expected = "https://s3.toil.cc/vot/output444.webm";
    expect(await normalize(expected)).toEqual(expected);
  });
});

test("bluesky", async () => {
  const expected = "https://bsky.app/profile/bsky.app/post/3kkrqzuydho2v";
  expect(await normalize(expected)).toEqual(expected);
});

describe("kodik", () => {
  test("seria", async () => {
    expect(
      await normalize(
        "https://kodikplayer.com/seria/864861/1f1f70ee75bbb2f1806e90db27ec151b/720p?translations=false&min_age=18",
      ),
    ).toEndWith(".mp4:hls:manifest.m3u8");
  });
  test("serial", async () => {
    expect(
      await normalize(
        "https://kodikplayer.com/serial/31656/60a52cca719ac3447cdba400c1b80b40/720p",
      ),
    ).toEndWith(".mp4:hls:manifest.m3u8");
  });
  test("video", async () => {
    expect(
      await normalize(
        "https://kodikplayer.com/video/9935/313bc89421b094f6f374cc7420e00ad1/720p?translations=false&min_age=16",
      ),
    ).toEndWith(".mp4:hls:manifest.m3u8");
  });
});

test("patreon", async () => {
  const postUrl = "https://stream.mux.com/example.m3u8";
  const fetchFn: FetchFunction = async () =>
    Response.json({
      data: {
        attributes: {
          content: "",
          post_file: { media_id: 123, url: postUrl },
        },
      },
    });
  const data = await getVideoData(
    "https://www.patreon.com/posts/choose-your-66310078",
    { fetchFn },
  );

  expect(data.url).toBe(postUrl);
});

describe("reddit", () => {
  const expected = "https://v.redd.it/l0wpsygl8tpc1/HLSPlaylist.m3u8";
  test("www", async () => {
    expect(
      await normalize(
        "https://www.reddit.com/r/Unexpected/comments/1bkqj2u/rookie_ninja_warrior_rises_to_the_top/",
      ),
    ).toStartWith(expected);
  });
  test("new", async () => {
    expect(
      await normalize(
        "https://new.reddit.com/r/Unexpected/comments/1bkqj2u/rookie_ninja_warrior_rises_to_the_top/",
      ),
    ).toStartWith(expected);
  });
  test("old", async () => {
    expect(
      await normalize(
        "https://old.reddit.com/r/Unexpected/comments/1bkqj2u/rookie_ninja_warrior_rises_to_the_top/",
      ),
    ).toStartWith(expected);
  });
});

describe("kick", () => {
  test("video", async () => {
    const videoId = "01a29a7e-1178-73e1-9dff-5da934b6f3d1";
    const channelSlug = "eskrotos";
    const channelId = 30993522;
    const expectedUrl = "https://stream.kick.com/video/master.m3u8";
    const requests: string[] = [];
    const fetchFn: FetchFunction = async (input) => {
      const requestUrl = String(input);
      requests.push(requestUrl);
      if (requestUrl === `https://kick.com/api/v2/channels/${channelSlug}`) {
        return Response.json({ id: channelId });
      }
      if (
        requestUrl ===
        `https://web.kick.com/api/v1/channels/${channelId}/videos/${videoId}`
      ) {
        return Response.json({
          data: {
            channel: { id: channelId, slug: channelSlug },
            duration: 18812,
            id: videoId,
            recording_url: expectedUrl,
            title: "Example stream",
          },
          message: "Success",
        });
      }
      throw new Error(`Unexpected request: ${requestUrl}`);
    };

    const data = await getVideoData(
      `https://kick.com/${channelSlug}/videos/${videoId}`,
      { fetchFn },
    );

    expect(requests).toEqual([
      `https://kick.com/api/v2/channels/${channelSlug}`,
      `https://web.kick.com/api/v1/channels/${channelId}/videos/${videoId}`,
    ]);
    expect(data).toEqual({
      url: expectedUrl,
      videoId: `videos/${channelSlug}/${videoId}`,
      host: "kick",
      duration: 18812,
      title: "Example stream",
    });
  });
});

test("apple_developer", async () => {
  const normalized = await normalize(
    "https://developer.apple.com/videos/play/wwdc2024/10068/",
  );
  expect(normalized).toStartWith(
    "https://devstreaming-cdn.apple.com/videos/wwdc/2024/10068/",
  );
  expect(normalized).toEndWith("cmaf.m3u8");
});

test("epicgames", async () => {
  const normalized = await normalize(
    "https://dev.epicgames.com/community/learning/tutorials/lMr9/unreal-engine-begin-play-programming",
  );
  expect(normalized).toStartWith("https://cdn.qstv.on.epicgames.com/");
});

test("odysee", async () => {
  const normalized = await normalize(
    "https://odysee.com/@fort_boyard:b/%C3%89mission-du-mercredi-14-ao%C3%BBt-2024-en-replay---Fort-Boyard---toujours-plus-fort-!:5",
  );
  expect(normalized).toStartWith("https://player.odycdn.com/");
});

test("archive", async () => {
  const expected =
    "https://archive.org/details/CrCap/Pokemon+Advanced+Generation/%5BRAW%5D+Pokemon+Advanced+Generation+%5B480p%5D/%5BRAW%5D+Pokemon+Advanced+Generation+-+01+%5B480p%5D.mkv";
  expect(await normalize(expected)).toStartWith(expected);
});

describe("coursehunterLike", () => {
  test("coursehunter", async () => {
    const normalized = await normalize(
      "https://coursehunter.net/course/intensiv-docker-2-0?lesson=3",
    );
    expect(normalized).toStartWith(`https://${config.mediaProxy}/`);
    expect(unproxy(normalized)).toInclude("coursehunter.net");
    expect(unproxy(normalized)).toContain("/api/v1/media/lesson/");
  });
  test("coursetrain", async () => {
    const normalized = await normalize(
      "https://coursetrain.net/course/uderzhanie-sostoyaniya-i-upravlenie-emociyami-emocionalnyy-intellekt-v-deystvii?lesson=1",
    );
    expect(normalized).toStartWith(`https://${config.mediaProxy}/`);
    expect(unproxy(normalized)).toInclude("coursetrain.net");
    expect(unproxy(normalized)).toContain("/api/v1/media/lesson/");
  });
});

describe("sap", () => {
  const courseUrl =
    "https://learning.sap.com/courses/opportunities-and-success-for-partners-in-sap-s-industry-cloud";
  test("course demo", async () => {
    const normalized = await normalize(courseUrl);

    expect(normalized).toInclude("kaltura.com");
    expect(normalized).toInclude(".mp4");
  });
  test("course video", async () => {
    const normalized = await normalize(
      `${courseUrl}/introduction-to-sap-s-industry-cloud-for-partners_LE_fe1cc42e-59b4-45fd-8b23-2561c6aa9331`,
    );

    expect(normalized).toInclude("kaltura.com");
    expect(normalized).toInclude(".mp4");
  });
  test("learning journey", async () => {
    const learningJourney =
      "https://learning.sap.com/learning-journeys/discovering-sap-activate-implementation-tools-and-methodology/describing-sap-activate";
    const normalized = await normalize(learningJourney);

    expect(normalized).toInclude("kaltura.com");
    expect(normalized).toInclude(".mp4");
  });
});

describe("watchporn.to", () => {
  test("watchpornto", async () => {
    const expected = "https://watchporn.to/video/80811/latinsandra-the-cuck/";
    const normalized = await normalize(expected);
    expect(normalized).toEqual(expected);
  });
  test("watchpornto", async () => {
    const expected = "https://watchporn.to/embed/80811";
    const normalized = await normalize(expected);
    expect(normalized).toEqual(expected);
  });
});

test("linkedin", async () => {
  const expected =
    "https://www.linkedin.com/learning/learning-personal-branding-2018/your-most-powerful-marketing-tool";
  const normalized = await normalize(
    `${expected}?autoplay=true&trk=course_preview&upsellOrderOrigin=default_guest_learning`,
  );
  expect(normalized).toStartWith(`https://${config.mediaProxy}`);
  expect(normalized).toIncludeRepeated(`dms.licdn.com`, 2);
});

test("porntn", async () => {
  const normalized = await normalize(
    "https://porntn.com/videos/23452/maimy-asmr-9-april-2025-kissing-you/",
  );
  expect(normalized).toInclude("porntn.com");
});

test("dzen", async () => {
  const expected = "https://dzen.ru/video/watch/667d9f7f73e0bf4fe67fee32";
  const normalized = await normalize(expected);
  expect(normalized).toEqual(expected);
});

describe("zdf", () => {
  const expected =
    "https://www.zdf.de/play/serien/blutige-anfaenger-102/cop-killer-104";

  test("play", async () => {
    const normalized = await normalize(expected);
    expect(normalized).toEqual(expected);
  });

  test("play without www + trailing slash + query", async () => {
    const normalized = await normalize(
      "https://zdf.de/play/serien/blutige-anfaenger-102/cop-killer-104/?foo=bar",
    );
    expect(normalized).toEqual(expected);
  });
});

describe("jove", () => {
  const expected =
    "https://app.jove.com/v/10261/preparing-and-administering-intramuscular-injections";
  const localizedPublicUrls = [
    "https://www.jove.com/cn/v/10199/basic-life-support-cardiopulmonary-resuscitation-and-defibrillation",
  ] as const;
  const localizedExpected =
    "https://app.jove.com/v/10199/basic-life-support-cardiopulmonary-resuscitation-and-defibrillation";

  test("canonical", async () => {
    expect(await normalize(expected)).toEqual(expected);
  });

  test("localized path + query", async () => {
    expect(
      await normalize(
        "https://app.jove.com/pl/v/10261/preparing-and-administering-intramuscular-injections?trialstart=1&section=4",
      ),
    ).toEqual(expected);
  });

  test("www domain", async () => {
    expect(
      await normalize(
        "https://www.jove.com/v/10261/preparing-and-administering-intramuscular-injections",
      ),
    ).toEqual(expected);
  });

  for (const localizedUrl of localizedPublicUrls) {
    test(`localized public domain ${new URL(localizedUrl).pathname.split("/")[1]}`, async () => {
      expect(await normalize(localizedUrl)).toEqual(localizedExpected);
    });
  }
});

describe("cloudflare stream", () => {
  test("iframe", async () => {
    const expected =
      "https://iframe.cloudflarestream.com/392348aa04e4f6a09437f43319ee6a3d?ad-url=https%3A%2F%2Fpubads.g.doubleclick.net%2Fgampad%2Flive%2Fads%3Fiu%3D%2F23018193484%2Ftcn_preroll%26tfcd%3D0%26npa%3D0%26sz%3D640x480%257C640x480%26gdfp_req%3D1%26unviewed_position_start%3D1%26output%3Dvast%26env%3Dvp%26impl%3Ds%26correlator%3D%26nofb%3D1%26vad_type%3Dlinear%26description_url%3D%252Flavrov-interview%26cust_params%3Dvideo_id%253D403&preload=metadata&autoplay=true";
    const normalized = await normalize(expected);
    expect(normalized).toEqual(expected);
  });
  test("embed", async () => {
    const expected =
      "https://embed.cloudflarestream.com/embed/iframe.fla9.9caa4cd.html?videoId=f677b46ad2860f8e716a5d9051d67ec7";
    const normalized = await normalize(expected);
    expect(normalized).toEqual(expected);
  });
  test("customer", async () => {
    const expected =
      "https://customer-k5rghq683w5sm3cf.cloudflarestream.com/08305713d67ee6e204c0435b7ae5ce7f/iframe?muted=true&preload=true&loop=true&autoplay=true&poster=https%3A%2F%2Fcustomer-k5rghq683w5sm3cf.cloudflarestream.com%2F08305713d67ee6e204c0435b7ae5ce7f%2Fthumbnails%2Fthumbnail.jpg%3Ftime%3D%26height%3D600";
    const normalized = await normalize(expected);
    expect(normalized).toEqual(expected);
  });
});

describe("loom", () => {
  const expected =
    "https://www.loom.com/share/a0c5fd9e3e5f4beb9151b076b20f77fb";
  test("embed", async () => {
    const videoUrl =
      "https://www.loom.com/embed/a0c5fd9e3e5f4beb9151b076b20f77fb";
    const normalized = await normalize(videoUrl);
    expect(normalized).toEqual(expected);
  });
  test("customer", async () => {
    const normalized = await normalize(expected);
    expect(normalized).toEqual(expected);
  });
});

test("rt news", async () => {
  const normalized = await normalize(
    "https://www.rt.com/russia/610519-putin-attends-mass-christmas/",
  );
  expect(normalized).toInclude(".mp4");
});

test("bitview", async () => {
  const normalized = await normalize(
    "https://www.bitview.net/watch?v=0rnJ4lQr",
  );
  expect(normalized).toInclude(".mp4");
});

describe("thisvid", () => {
  test("videos", async () => {
    const expected = "https://thisvid.com/videos/any-video";
    expect(await normalize(expected)).toBe(expected);
  });
  test("embed", async () => {
    const expected = "https://thisvid.com/embed/234234324324";
    expect(await normalize(expected)).toBe(expected);
  });
});

describe("ign", () => {
  test("post video", async () => {
    const expected = "https://de.ign.com/destiny-2/146053/video/embed";
    const normalized = await normalize(expected);
    if (proxied) {
      expect(normalized).toStartWith(`https://${config.mediaProxy}`);
    } else {
      expect(normalized).toBe(expected);
    }
  });
  test("post video embed", async () => {
    const expected =
      "https://de.ign.com/destiny-2/146053/video/destiny-2-heresy-offizieller-high-heresy-cinematic-trailer";
    const normalized = await normalize(expected);
    if (proxied) {
      expect(normalized).toStartWith(`https://${config.mediaProxy}`);
    } else {
      expect(normalized).toBe(expected);
    }
  });
  test("video", async () => {
    const expected =
      "https://www.ign.com/videos/5-things-to-know-about-atomfall";
    expect(await normalize(expected)).toStartWith(
      `https://${config.mediaProxy}`,
    );
  });
});

test("bunkr", async () => {
  const normalized = await normalize("https://bunkr.cr/f/Ry0ahg2JHhCHX");
  expect(normalized).toInclude(".mp4");
});

test("imdb", async () => {
  const expected = "https://www.imdb.com/video/vi2443363097";
  const normalized = await normalize(expected);
  expect(normalized).toBe(expected);
});

test("telegram", async () => {
  const expected = "https://t.me/topor/42828";
  const normalized = await normalize(expected);
  expect(normalized).toBe(expected);
});

test("wistia", async () => {
  const expected = "https://fast.wistia.net/embed/iframe/990l9y356a";
  const normalized = await normalize(expected);
  expect(normalized).toBe(expected);
});

describe("joidatabase", () => {
  const expectedId = "f6898c3d4b9cd2914a58e4b0";
  const expected = `https://www.the-joi-database.com/api/stream/${expectedId}`;

  // the site cuts bun's TLS fingerprint via Cloudflare, so helper tests
  // run against fixtures instead of the live site
  const joiFetch = ((input: string | URL | Request) => {
    const url = String(input);
    let body = "";
    if (url.endsWith("_360p.m3u8")) {
      body = [
        "#EXTM3U",
        "#EXT-X-TARGETDURATION:13",
        "#EXTINF:10.233333,",
        "seg_0000.ts",
        "#EXTINF:12.3,",
        "seg_0001.ts",
        "#EXT-X-ENDLIST",
      ].join("\n");
    } else if (url.includes("/api/stream/")) {
      body = [
        "#EXTM3U",
        '#EXT-X-STREAM-INF:BANDWIDTH=4337382,RESOLUTION=640x360,NAME="360"',
        `video_${expectedId}_360p.m3u8`,
      ].join("\n");
    } else {
      body =
        '<html><head><meta property="og:title" content="Test joi video"/></head></html>';
    }
    return Promise.resolve(new Response(body, { status: 200 }));
  }) as unknown as FetchFunction;

  const normalizeJoi = async (url: string) => {
    const data = await getVideoData(url, { fetchFn: joiFetch });
    return data?.url;
  };

  test("normal", async () => {
    const normalized = await normalizeJoi(
      `https://www.the-joi-database.com/watch/${expectedId}`,
    );
    expect(normalized).toBe(expected);
  });
  test("embed", async () => {
    const normalized = await normalizeJoi(
      `https://www.the-joi-database.com/embed/${expectedId}`,
    );
    expect(normalized).toBe(expected);
  });
  test("s1 domain", async () => {
    const normalized = await normalizeJoi(
      `https://s1.the-joi-database.com/embed/${expectedId}`,
    );
    expect(normalized).toBe(expected);
  });
  test("duration from playlist", async () => {
    const data = await getVideoData(
      `https://www.the-joi-database.com/watch/${expectedId}`,
      { fetchFn: joiFetch },
    );
    expect(data?.duration).toBeCloseTo(22.533333, 4);
  });
  test("title from og meta", async () => {
    const data = await getVideoData(
      `https://www.the-joi-database.com/watch/${expectedId}`,
      { fetchFn: joiFetch },
    );
    expect(data?.title).toBe("Test joi video");
  });
});

describe("ted", () => {
  const talkUrl =
    "https://www.ted.com/talks/ken_robinson_says_schools_kill_creativity";

  test("talk page", async () => {
    const data = await getVideoData(talkUrl, { fetchFn: fetchWithProxy });
    expect(data.host).toBe("ted");
    expect(data.videoId).toBe("ken_robinson_says_schools_kill_creativity");
    expect(data.translationHelp?.[0]?.target).toBe("video_file_url");
    expect(data.translationHelp?.[0]?.targetUrl).toInclude(".mp4");
    expect(data.duration).toBeGreaterThan(60);
  });

  test("embed page", async () => {
    const data = await getVideoData(
      "https://embed.ted.com/talks/ken_robinson_says_schools_kill_creativity",
      { fetchFn: fetchWithProxy },
    );
    expect(data.videoId).toBe("ken_robinson_says_schools_kill_creativity");
    expect(data.translationHelp?.[0]?.targetUrl).toInclude(".mp4");
  });
});
