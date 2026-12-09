import { PassmojiApiRepository } from "./passmoji-api.repo";
import type { IHealthRepository } from "~/repositories/types/repositories";
import type { HealthResponseDto } from "~/api/dtos/responses/auth-response.model";

export class HealthRepository extends PassmojiApiRepository implements IHealthRepository {
  async version(): Promise<string | null> {
    try {
      const { data } = await this.api.request<HealthResponseDto>("GET", "/health");
      return data.version ?? null;
    } catch {
      return null;
    }
  }
}
