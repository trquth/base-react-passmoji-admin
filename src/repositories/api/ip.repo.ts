import { PassmojiApiRepository } from "./passmoji-api.repo";
import type { IIpRepository } from "~/repositories/types/repositories";
import type { IpListResponseDto } from "~/api/dtos/responses/ip-response.model";
import type { TrustIpRequestDto } from "~/api/dtos/requests/requests.model";
import { ipListToModelMapper } from "~/api/mappers/passmoji.mapper";
import type { IpFilter } from "~/models/security/ip.model";

type O = { signal?: AbortSignal };
const enc = encodeURIComponent;

export class IpRepository extends PassmojiApiRepository implements IIpRepository {
  async list(filter: IpFilter) {
    const { data } = await this.api.request<IpListResponseDto>("GET", "/admin/security/ips", undefined, { params: { filter } });
    return ipListToModelMapper(data);
  }
  async trust(ip: string, note: string, o?: O) {
    const body: TrustIpRequestDto = { ip, note: note || undefined };
    await this.api.request("POST", "/admin/security/ips/trust", body, o);
  }
  async untrust(ip: string, o?: O) {
    await this.api.request("DELETE", `/admin/security/ips/${enc(ip)}/trust`, undefined, o);
  }
  async block(ip: string, o?: O) {
    await this.api.request("POST", `/admin/security/ips/${enc(ip)}/block`, undefined, o);
  }
  async unblock(ip: string, o?: O) {
    await this.api.request("DELETE", `/admin/security/ips/${enc(ip)}/block`, undefined, o);
  }
}
