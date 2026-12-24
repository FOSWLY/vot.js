import { BaseHelper } from "./base";

const zdfPlayPathRe = /^\/play\/([^/?#]+)\/([^/?#]+)\/([^/?#]+)\/?$/i;

export default class ZDFHelper extends BaseHelper {
  async getVideoId(url: URL) {
    const match = zdfPlayPathRe.exec(url.pathname);
    return match?.slice(1).join("/");
  }
}
