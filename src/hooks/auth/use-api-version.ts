import { useEffect, useState } from "react";
import { healthRepository } from "~/container/app.singleton";

/** "0.3.0" from GET /health; null until it answers or when it fails */
export function useApiVersion(): string | null {
  const [version, setVersion] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    void healthRepository.version().then((v) => alive && setVersion(v));
    return () => {
      alive = false;
    };
  }, []);
  return version;
}
