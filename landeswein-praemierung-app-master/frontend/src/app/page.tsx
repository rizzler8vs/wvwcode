"use client";

import { useAppSelector } from "@/lib/hooks";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function HomePage() {
  const isAuth = useAppSelector((state) => state.auth.isAuth);
  const router = useRouter();

  useEffect(() => {
    if (isAuth) {
      router.push("/praemierungen");
    } else {
      router.push("/login");
    }
  }, [isAuth, router]);

  return null;
}
