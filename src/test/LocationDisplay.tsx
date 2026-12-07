import { useLocation } from "react-router-dom";

/** Mostra a URL atual, para os testes conferirem navegações. */
export function LocationDisplay() {
  const { pathname, hash } = useLocation();
  return <output data-testid="location">{pathname + hash}</output>;
}
