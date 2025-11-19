"use client";

import { login, logout } from "@/lib/features/auth/authSlice";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { useEffect, useState } from "react";
import LoadingSpinner from "./LoadingSpinner";
import { usePathname, useRouter } from "next/navigation";

const checkAuthCookie = (): boolean => {
  const cookies = document.cookie.split(";");

  return cookies.some((cookie) => cookie.trim().startsWith("is_auth=true"));
};

const PUBLIC_ROUTES = ["/login"];

export default function Authentication({
  children,
}: {
  children: React.ReactNode;
}) {
  const isAuth = useAppSelector((state) => state.auth.isAuth);
  const dispatch = useAppDispatch();
  const [initAuth, setInitAuth] = useState(false);
  const [init, setInit] = useState(false);
  const path = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (init) {
      return;
    }

    const isAuthenticated = checkAuthCookie();

    if (isAuthenticated) {
      dispatch(login({ accessToken: "" }));
    } else {
      dispatch(logout());
    }

    setInitAuth(true);
  }, [dispatch, init]);

  useEffect(() => {
    if (!initAuth) {
      return;
    }

    const isPublic = PUBLIC_ROUTES.some((uri) => uri.startsWith(path));

    if (!isPublic && !isAuth) {
      router.replace("/login");
    }

    setInit(true);
  }, [initAuth, isAuth, path, router]);

  if (!init) {
    return <LoadingSpinner size="xl" />;
  }

  return <>{children}</>;
}
