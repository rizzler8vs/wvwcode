package filter

import (
	"context"
	"fmt"
	"net/http"
	"strings"

	"github.com/soner3/landeswein-praemierung-app/internal/core/exception"
	"github.com/soner3/landeswein-praemierung-app/internal/infrastructure/config"
	"github.com/soner3/landeswein-praemierung-app/internal/infrastructure/security/token"
)

const BearerPrefix = "Bearer "
const AuthHeader = "Authorization"

type contextKey string

const ErrAuthContextKey contextKey = "auth_error"
const UserClaims contextKey = "user_claims"

func BearerTokenFilter(app *config.Application) func(http.Handler) http.Handler {
	jwtService := token.NewJWTService(app)
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {

			authHeader := r.Header.Get(AuthHeader)

			if authHeader == "" {
				ctx := context.WithValue(r.Context(), ErrAuthContextKey, fmt.Errorf("%w: no authorization header value found", exception.ErrAuth))
				next.ServeHTTP(w, r.WithContext(ctx))
				return
			}

			tokenString := strings.TrimPrefix(authHeader, BearerPrefix)
			claims := &token.Claims{}
			if _, err := jwtService.Validate(tokenString, token.TokenTypeAccess, claims); err != nil {
				ctx := context.WithValue(r.Context(), ErrAuthContextKey, fmt.Errorf("%w: %s", exception.ErrAuth, err))
				next.ServeHTTP(w, r.WithContext(ctx))
				return
			}

			ctx := context.WithValue(r.Context(), UserClaims, claims)

			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}

}

// GetAuthError retrieves the authentication error from the context, if any.
func GetAuthError(ctx context.Context) error {
	if err, ok := ctx.Value(ErrAuthContextKey).(error); ok {
		return err
	}
	return nil
}

// GetUserClaims retrieves the user claims from the context, if available.
func GetUserClaims(ctx context.Context) *token.Claims {
	if claims, ok := ctx.Value(UserClaims).(*token.Claims); ok {
		return claims
	}
	return nil
}
