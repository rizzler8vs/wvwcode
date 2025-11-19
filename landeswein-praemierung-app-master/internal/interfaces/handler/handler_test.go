package handler_test

import (
	"bytes"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/golang-jwt/jwt/v5"
	"github.com/soner3/landeswein-praemierung-app/internal/infrastructure/config"
	"github.com/soner3/landeswein-praemierung-app/internal/infrastructure/repository"
	"github.com/soner3/landeswein-praemierung-app/internal/infrastructure/security/token"
	"github.com/soner3/landeswein-praemierung-app/internal/interfaces/dto"
	"github.com/soner3/landeswein-praemierung-app/internal/interfaces/handler"
	"github.com/soner3/landeswein-praemierung-app/internal/interfaces/routes"
	"github.com/soner3/landeswein-praemierung-app/internal/pkg/testutils"
	"github.com/soner3/landeswein-praemierung-app/internal/pkg/util"
)

var mockSignjwt = func() func() {
	oldSignJwt := util.SignJWT
	util.SignJWT = func(token *jwt.Token, secret []byte) (string, error) {
		return "", errors.New("forces error")
	}

	return func() {
		util.SignJWT = oldSignJwt
	}

}

var mockMarshall = func() func() {
	oldMarshall := util.Marshal
	util.Marshal = func(v any) ([]byte, error) {
		return nil, errors.New("forces error")
	}

	return func() {
		util.Marshal = oldMarshall
	}

}

var mockDecode = func() func() {
	oldDecode := util.Decode
	util.Decode = func(r io.Reader, v any) error {
		return errors.New("forced error")
	}

	return func() {
		util.Decode = oldDecode
	}

}

func Test_AuthHandler(t *testing.T) {

	// Init Repositories
	tabAdressRepo := repository.NewTabAdressRepository(testutils.TestApp, nil)

	// Initialize JWT Service

	jwtService := token.NewJWTService(testutils.TestApp)

	authRepo := handler.NewAuthRepository(testutils.TestApp, jwtService, tabAdressRepo)
	handler.NewAuthHandler(authRepo)

	csrfHandlerName := "TestCSRFHandlerSuccess"
	loginHandlerName := "TestLoginHandlerSuccess"
	refreshHandlerName := "TestRefreshHandlerSuccess"
	refreshCookieNotFoundName := "TestRefreshCookieNotFoundError"
	testCases := []struct {
		name          string
		method        string
		url           string
		body          any
		expStatusCode int
		mockFunc      func() func()
	}{
		// First 3
		{csrfHandlerName, http.MethodGet, "/api/v1/auth/csrf", nil, http.StatusNoContent, nil},
		{refreshCookieNotFoundName, http.MethodPost, "/api/v1/auth/refresh", nil, http.StatusNotFound, nil},
		{loginHandlerName, http.MethodPost, "/api/v1/auth/login", dto.LoginRequestDTO{Username: "username", Password: "password"}, http.StatusOK, nil},
		{refreshHandlerName, http.MethodPost, "/api/v1/auth/refresh", nil, http.StatusOK, nil},

		// Other handler
		{"TestLoginInvalidCredentials", http.MethodPost, "/api/v1/auth/login", dto.LoginRequestDTO{Username: "invalid", Password: "invalid"}, http.StatusBadRequest, mockDecode},
		{"TestLoginInvalidCredentials", http.MethodPost, "/api/v1/auth/login", dto.LoginRequestDTO{Username: "invalid", Password: "invalid"}, http.StatusBadRequest, nil},
		{"TestLoginTokenGenError", http.MethodPost, "/api/v1/auth/login", dto.LoginRequestDTO{Username: "username", Password: "password"}, http.StatusInternalServerError, mockSignjwt},
		{"TestLoginMarshallError", http.MethodPost, "/api/v1/auth/login", dto.LoginRequestDTO{Username: "username", Password: "password"}, http.StatusInternalServerError, mockMarshall},
		{"TestRefreshTokenGenError", http.MethodPost, "/api/v1/auth/refresh", nil, http.StatusUnauthorized, mockSignjwt},
		{"TestRefreshMarshallError", http.MethodPost, "/api/v1/auth/refresh", nil, http.StatusInternalServerError, mockMarshall},

		// Last
		{"TestLogoutHandlerSuccess", http.MethodPost, "/api/v1/auth/logout", nil, http.StatusNoContent, nil},
	}

	mux := routes.SetupRoutes(testutils.TestApp)
	ts := httptest.NewTLSServer(mux)
	defer ts.Close()

	csrfHeaderToken := ""
	csrfCookieToken := ""
	accessToken := ""
	refreshToken := ""

	for _, tc := range testCases {
		t.Run(tc.name, func(t *testing.T) {
			var res *http.Response
			var err error

			reqBody, err := util.Marshal(tc.body)

			if err != nil {
				t.Fatalf("marshalling testcase body failed: %q", err)
			}

			reader := bytes.NewReader(reqBody)

			req := httptest.NewRequest(tc.method, ts.URL+tc.url, reader)
			req.Header.Set("Content-Type", "application/json")
			req.Header.Set("Referer", "test")
			req.Header.Set("X-CSRF-Token", csrfHeaderToken)
			req.Header.Set("Authorization", "Bearer "+accessToken)
			req.RequestURI = ""

			req.AddCookie(&http.Cookie{
				Name:  config.CsrfCookieName,
				Value: csrfCookieToken,
			})

			if tc.name != refreshCookieNotFoundName {
				req.AddCookie(&http.Cookie{
					Name:  config.RefreshCookieName,
					Value: refreshToken,
				})
			}

			var cleanup func()

			if tc.mockFunc != nil {
				cleanup = tc.mockFunc()
			}

			switch tc.method {
			case http.MethodGet:
				res, err = ts.Client().Get(ts.URL + tc.url)
			case http.MethodPost:
				res, err = ts.Client().Do(req)
			default:
				if cleanup != nil {
					cleanup()
				}
				t.Fatalf("method %s is not supported", tc.method)
			}

			if cleanup != nil {
				cleanup()
			}

			if err != nil {
				t.Fatalf("error on %s request to %s: %q", tc.method, tc.url, err)
			}

			if tc.name == csrfHandlerName {
				csrfHeaderToken = res.Header.Get("X-CSRF-Token")
				cookies := res.Cookies()

				for _, c := range cookies {
					if c.Name == config.CsrfCookieName {
						csrfCookieToken = c.Value
					}

				}
			}

			if tc.name == loginHandlerName || tc.name == refreshHandlerName {
				var loginResDto dto.LoginResponseDTO
				err = util.Decode(res.Body, &loginResDto)
				if err != nil {
					t.Fatalf("unmarshalling test response body failed: %q", err)
				}
				cookies := res.Cookies()

				for _, c := range cookies {
					if c.Name == config.RefreshCookieName {
						refreshToken = c.Value
					}

				}

				accessToken = loginResDto.AccessToken

			}

			if res.StatusCode != tc.expStatusCode {
				t.Errorf("expected status code %d, got %d", tc.expStatusCode, res.StatusCode)
			}

		})
	}
}
