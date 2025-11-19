import { RootState } from "@/lib/store";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { Mutex } from "async-mutex";
import { logout, setAccessToken, setCsrf } from "../auth/authSlice";
import { TRefreshResponse } from "@/lib/schema/refresh";
import { TLoginResponse, TLoginSchema } from "@/lib/schema/login";
import { BASE_URL } from "@/lib/constants";

// create a new mutex
const mutex = new Mutex();
const baseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  credentials: "include",
  prepareHeaders: (headers, { getState }) => {
    const { csrfToken, accessToken } = (getState() as RootState).auth;
    if (csrfToken) {
      headers.set("X-Csrf-Token", `${csrfToken}`);
    }
    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }
    headers.set("Content-Type", "application/json");
    return headers;
  },
});
const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  // wait until the mutex is available without locking it
  await mutex.waitForUnlock();
  let result = await baseQuery(args, api, extraOptions);
  if (
    result.error &&
    (result.error.status === 401 || result.error.status === 403)
  ) {
    // checking whether the mutex is locked
    if (!mutex.isLocked()) {
      const release = await mutex.acquire();
      try {
        if (result.error.status === 403) {
          const csrfResult = await baseQuery(
            "/api/v1/auth/csrf",
            api,
            extraOptions
          );
          if (csrfResult.meta) {
            if (csrfResult.meta.response) {
              const csrfToken =
                csrfResult.meta.response.headers.get("X-Csrf-Token");
              if (csrfToken) {
                api.dispatch(
                  setCsrf({
                    csrfToken: csrfToken,
                  })
                );
                result = await baseQuery(args, api, extraOptions);
              }
            } else {
              console.error("Could not get csrf response");
            }
          } else {
            console.error("Could not get csrf response metadata");
          }
        } else {
          const refreshResult = await baseQuery(
            "/api/v1/auth/refresh",
            api,
            extraOptions
          );
          if (refreshResult.data) {
            const refreshRes: TRefreshResponse =
              refreshResult.data as TRefreshResponse;
            api.dispatch(
              setAccessToken({ accessToken: refreshRes.access_token })
            );
            // retry the initial query
            result = await baseQuery(args, api, extraOptions);
          } else {
            api.dispatch(logout());
          }
        }
      } finally {
        // release must be called once the mutex should be released again.
        release();
      }
    } else {
      // wait until the mutex is available without locking it
      await mutex.waitForUnlock();
      result = await baseQuery(args, api, extraOptions);
    }
  }
  return result;
};

export const api = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  endpoints: (build) => ({
    processLogin: build.mutation<TLoginResponse, TLoginSchema>({
      query: (body) => ({
        url: "/api/v1/auth/login",
        method: "POST",
        body: JSON.stringify(body),
      }),
    }),
    processLogout: build.mutation<void, void>({
      query: () => ({
        url: "/api/v1/auth/logout",
        method: "POST",
      }),
    }),
  }),
});

// Export hooks for usage in functional components, which are
// auto-generated based on the defined endpoints
export const { useProcessLoginMutation, useProcessLogoutMutation } = api;
