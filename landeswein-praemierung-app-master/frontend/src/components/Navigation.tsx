"use client";

import {
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
} from "@headlessui/react";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/16/solid";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Button from "./Button";
import Image from "next/image";
import logo from "@/image/logo.png";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import LoadingSpinner from "./LoadingSpinner";
import ErrorContainer from "./FetchErrorContainer";
import { useProcessLogoutMutation } from "@/lib/features/api/apiSlice";
import { logout } from "@/lib/features/auth/authSlice";

const navigation = [{ name: "Prämierungen", href: "/praemierungen" }];

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(" ");
}

export default function Navigation() {
  const path = usePathname();
  const isAuth = useAppSelector((state) => state.auth.isAuth);
  const [processLogout, { isLoading, error }] = useProcessLogoutMutation();
  const router = useRouter();
  const dispatch = useAppDispatch();

  async function handleLogout() {
    try {
      await processLogout().unwrap();
      dispatch(logout());
      router.replace("/login");
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <>
      <Disclosure
        as="nav"
        className="border-b border-gray-200 dark:border-white/10"
      >
        <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 justify-between">
            <div className="flex">
              <Link href={"/"} className="flex gap-2 shrink-0 items-center">
                <Image
                  alt="Landesweinprämierung Württemberg"
                  src={logo}
                  className="mx-auto h-10 w-auto mb-1"
                  width={100}
                  height={40}
                  priority
                />
                <span className="font-semibold text-xl hidden lg:block">
                  Landesweinprämierung Württemberg
                </span>
                <span className="font-semibold text-xl lg:hidden">WVW</span>
              </Link>
              {isAuth && (
                <div className="hidden lg:-my-px lg:ml-6 lg:flex lg:space-x-8">
                  {navigation.map((item) => {
                    const isActive =
                      item.href === "/"
                        ? path === "/"
                        : path.startsWith(item.href);
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        className={classNames(
                          isActive
                            ? "border-red-600 text-gray-900 dark:border-red-500 dark:text-white"
                            : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:border-white/20 dark:hover:text-gray-200",
                          "inline-flex items-center border-b-2 px-1 pt-1 text-md font-medium"
                        )}
                      >
                        {item.name}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="hidden lg:-my-px lg:ml-6 lg:flex lg:space-x-8">
              {!isAuth && (
                <Link
                  href={"/login"}
                  className="flex justify-center items-center"
                >
                  <Button text="Anmelden" />
                </Link>
              )}

              {isAuth && (
                <div className="flex justify-center items-center">
                  <Button
                    onClick={handleLogout}
                    text="Abmelden"
                    disabled={isLoading}
                    isLoading={isLoading}
                    className="w-full"
                    loadingComponent={
                      isLoading ? (
                        <LoadingSpinner size="sm" className="text-white" />
                      ) : null
                    }
                  />
                </div>
              )}
            </div>
            <div className="-mr-2 flex items-center lg:hidden">
              {/* Mobile menu button */}
              <DisclosureButton className="group relative inline-flex items-center justify-center rounded-md bg-white p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-500 focus:outline-2 focus:outline-offset-2 focus:outline-red-600 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-white dark:focus:outline-red-500">
                <span className="absolute -inset-0.5" />
                <span className="sr-only">Öffne Menü</span>
                <Bars3Icon
                  aria-hidden="true"
                  className="block size-6 group-data-open:hidden"
                />
                <XMarkIcon
                  aria-hidden="true"
                  className="hidden size-6 group-data-open:block"
                />
              </DisclosureButton>
            </div>
          </div>
        </div>

        <DisclosurePanel className="lg:hidden">
          {isAuth && (
            <div className="space-y-1 pt-2 pb-3">
              {navigation.map((item) => {
                const isActive =
                  item.href === "/" ? path === "/" : path.startsWith(item.href);
                return (
                  <DisclosureButton key={item.name} as={Link} href={item.href}>
                    <div
                      aria-current={isActive ? "page" : undefined}
                      className={classNames(
                        isActive
                          ? "border-red-600 bg-red-50 text-red-700 dark:border-red-500 dark:bg-red-600/10 dark:text-red-300"
                          : "border-transparent text-gray-600 hover:border-gray-300 hover:bg-gray-50 hover:text-gray-800 dark:text-gray-400 dark:hover:border-gray-500 dark:hover:bg-white/5 dark:hover:text-gray-200",
                        "block border-l-4 py-2 pr-4 pl-3 text-base font-medium"
                      )}
                    >
                      {item.name}
                    </div>
                  </DisclosureButton>
                );
              })}
            </div>
          )}

          <div className="border-t border-gray-200 pt-4 pb-3 dark:border-gray-700">
            <div className="mt-3 space-y-1">
              {!isAuth && (
                <Link
                  href={"/login"}
                  className={classNames(
                    path.startsWith("/login")
                      ? "border-red-600 bg-red-50 text-red-700 dark:border-red-500 dark:bg-red-600/10 dark:text-red-300"
                      : "border-transparent text-gray-600 hover:border-gray-300 hover:bg-gray-50 hover:text-gray-800 dark:text-gray-400 dark:hover:border-gray-500 dark:hover:bg-white/5 dark:hover:text-gray-200",
                    "block border-l-4 py-2 pr-4 pl-3 text-base font-medium"
                  )}
                >
                  Anmelden
                </Link>
              )}

              {isAuth && (
                <div className="flex justify-center items-center">
                  <Button
                    onClick={handleLogout}
                    text="Abmelden"
                    disabled={isLoading}
                    isLoading={isLoading}
                    className="w-3/4 mx-auto"
                    loadingComponent={
                      isLoading ? (
                        <LoadingSpinner size="sm" className="text-white" />
                      ) : null
                    }
                  />
                </div>
              )}
            </div>
          </div>
        </DisclosurePanel>
      </Disclosure>
      {error && <ErrorContainer error={error} />}
    </>
  );
}
