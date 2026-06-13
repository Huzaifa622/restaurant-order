"use client";

import { createContext, useContext } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { QUERY_KEYS } from "@/common/constants/query-keys";
import type { UserRole } from "@/common/types";

interface SessionUser {
  id: string;
  email: string;
  role: UserRole;
  restaurantId: string;
}

interface UserContextValue {
  user: SessionUser | null;
  isLoading: boolean;
}

const UserContext = createContext<UserContextValue>({
  user: null,
  isLoading: true,
});

export function UserProvider({ children }: { children: React.ReactNode }) {
  const { data: user = null, isLoading } = useQuery({
    queryKey: QUERY_KEYS.AUTH.ME,
    queryFn: async () => {
      const { data } = await api.get<{ user: SessionUser }>("/auth/me");
      return data.user;
    },
    retry: false,
  });

  return (
    <UserContext.Provider value={{ user, isLoading }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
