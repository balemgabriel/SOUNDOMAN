"use client";

import { useCallback, useEffect, useState } from "react";
import {
  loadIdentity,
  PARTY_COLORS,
  sanitizeColor,
  sanitizeName,
  saveIdentity,
  type ListenerIdentity,
} from "@/lib/party-protocol";

export function usePartyIdentity(role: "host" | "listener") {
  const [identity, setIdentity] = useState<ListenerIdentity>(() => ({
    name: role === "host" ? "HOST" : "GUEST",
    color: role === "host" ? PARTY_COLORS[0] : PARTY_COLORS[3],
  }));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setIdentity(loadIdentity(role));
    setReady(true);
  }, [role]);

  const update = useCallback(
    (patch: Partial<ListenerIdentity>) => {
      setIdentity((current) => {
        const next: ListenerIdentity = {
          name:
            patch.name !== undefined
              ? sanitizeName(
                  patch.name,
                  role === "host" ? "HOST" : "GUEST",
                )
              : current.name,
          color:
            patch.color !== undefined
              ? sanitizeColor(patch.color, current.color)
              : current.color,
        };
        saveIdentity(next);
        return next;
      });
    },
    [role],
  );

  return { identity, ready, update };
}
