import type ApiBase from "~/api/core/api-base";

/** The one place that holds the ApiBase; every HTTP repository extends it */
export abstract class PassmojiApiRepository {
  constructor(protected readonly api: ApiBase) {}
}
