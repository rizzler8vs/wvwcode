package filter

import (
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/soner3/landeswein-praemierung-app/internal/core/exception"
	"github.com/soner3/landeswein-praemierung-app/internal/infrastructure/security/token"
	"github.com/soner3/landeswein-praemierung-app/internal/pkg/testutils"
)

func Test_Middleware(t *testing.T) {
	jwtService := token.NewJWTService(testutils.TestApp)
	tokenPair, err := jwtService.GenTokenPair("random", context.Background())
	if err != nil {
		t.Fatalf("failed to generate token pair: %q", err)
	}
	ctx := context.Background()

	testCases := []struct {
		name      string
		mdw       func(http.Handler) http.Handler
		header    map[string][]string
		ctx       context.Context
		expStatus int
	}{
		{"TestBearerMdwMissingAuthHeader", BearerTokenFilter(testutils.TestApp), nil, nil, 0},
		{"TestBearerMdwInvalidToken", BearerTokenFilter(testutils.TestApp), map[string][]string{"Authorization": {"Bearer token"}}, nil, 0},
		{"TestBearerMdwSuccess", BearerTokenFilter(testutils.TestApp), map[string][]string{"Authorization": {fmt.Sprintf("Bearer %s", tokenPair.AccessToken)}}, nil, 0},
		{"TestCSRFErrorHandler", func(h http.Handler) http.Handler { return CSRFErrorHandler(testutils.TestApp) }, nil, nil, http.StatusForbidden},
		{"TestAuthenticatorFilterHasError", AuthenticatorFilter, nil, context.WithValue(ctx, ErrAuthContextKey, fmt.Errorf("%w: %s", exception.ErrAuth, "auth failed")), http.StatusUnauthorized},
		{"TestAuthenticatorFilterHasNoError", AuthenticatorFilter, nil, context.WithValue(ctx, ErrAuthContextKey, nil), 0},
	}

	for _, tc := range testCases {
		t.Run(tc.name, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodPost, "http://domain.com", nil)
			if tc.header != nil {
				req.Header = tc.header
			}
			if tc.ctx != nil {
				req = req.WithContext(tc.ctx)
			}

			res := httptest.NewRecorder()

			handler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {})
			handler(res, req)
			tc.mdw(handler).ServeHTTP(res, req)

			if tc.expStatus != 0 {
				if res.Code != tc.expStatus {
					t.Errorf("expected %d, got %d", tc.expStatus, res.Code)
				}

			}
		})

	}

}

func Test_GetCtxValue(t *testing.T) {
	emptyCtx := context.Background()

	fillCtx := context.Background()

	fillCtx = context.WithValue(fillCtx, ErrAuthContextKey, fmt.Errorf("%w: %s", exception.ErrAuth, "auth failed"))
	fillCtx = context.WithValue(fillCtx, UserClaims, &token.Claims{})

	if err := GetAuthError(emptyCtx); err != nil {
		t.Errorf("expected nil, got %v", err)
	}

	if err := GetAuthError(fillCtx); err == nil {
		t.Errorf("expected error, got nil")
	}

	if claims := GetUserClaims(emptyCtx); claims != nil {
		t.Errorf("expected nil, got %v", claims)
	}

	if claims := GetUserClaims(fillCtx); claims == nil {
		t.Errorf("expected claims, got nil")
	}

}
