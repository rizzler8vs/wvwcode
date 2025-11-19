package filter

import (
	"net/http"

	"github.com/soner3/landeswein-praemierung-app/internal/infrastructure/problem"
)

func AuthenticatorFilter(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if err := GetAuthError(r.Context()); err != nil {
			p := problem.NewProblemDetails(err, http.StatusUnauthorized, "Unauthorized", r.RequestURI)
			p.ServeJSON(w)
			return
		}
		next.ServeHTTP(w, r)

	})

}
