"use client";

import Button from "@/components/Button";
import FetchErrorContainer from "@/components/FetchErrorContainer";
import InputComponent from "@/components/InputComponent";
import LoadingSpinner from "@/components/LoadingSpinner";
import logo from "@/image/logo.png";
import { useProcessLoginMutation } from "@/lib/features/api/apiSlice";
import { login } from "@/lib/features/auth/authSlice";
import { useAppDispatch } from "@/lib/hooks";
import { loginSchema, TLoginSchema } from "@/lib/schema/login";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TLoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      password: "",
      username: "",
    },
  });
  const [processLogin, { isLoading, error }] = useProcessLoginMutation();
  const router = useRouter();

  const isFetching = isLoading || isSubmitting;

  const onSubmit = async function (data: TLoginSchema) {
    try {
      const res = await processLogin(data).unwrap();
      dispatch(login({ accessToken: res.access_token }));
      router.push("/praemierungen");
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      <div className="flex flex-col justify-center px-6 py-12 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-sm">
          <Image
            alt="Landesweinprämierung Württemberg"
            src={logo}
            className="mx-auto h-10 w-auto"
            width={100}
            height={40}
            priority
          />
          <h2 className="mt-10 text-center text-2xl/9 font-bold tracking-tight text-gray-900 dark:text-white">
            Bitte mit Account anmelden
          </h2>
        </div>

        <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
          {error && (
            <div className="my-3">
              <FetchErrorContainer error={error} />
            </div>
          )}
          <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-6"
          >
            <InputComponent
              label="Benutzername"
              register={register("username")}
              error={errors.username?.message}
              required
              type="text"
              name="username"
              id="usernameLoginId"
              autoComplete="username"
            />

            <InputComponent
              label="Passwort"
              register={register("password")}
              error={errors.password?.message}
              required
              type="password"
              name="password"
              id="passwordLoginId"
              autoComplete="password"
            />

            <Button
              text="Einloggen"
              disabled={isFetching}
              isLoading={isFetching}
              className="w-full"
              loadingComponent={
                isFetching ? (
                  <LoadingSpinner size="sm" className="text-white" />
                ) : null
              }
            />
          </form>
        </div>
      </div>
    </>
  );
}
