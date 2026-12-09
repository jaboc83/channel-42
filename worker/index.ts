import handler from "vinext/server/fetch-handler";
import { protectPublicResponse } from "../lib/privacy-headers";

export default {
  async fetch(...args: Parameters<typeof handler.fetch>) {
    return protectPublicResponse(await handler.fetch(...args));
  },
};
