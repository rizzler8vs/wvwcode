package filter

import (
	"fmt"
	"net/http"

	"github.com/go-chi/chi/v5/middleware"
	"github.com/gorilla/csrf"
	"github.com/soner3/landeswein-praemierung-app/internal/core/exception"
	"github.com/soner3/landeswein-praemierung-app/internal/infrastructure/config"
	"github.com/soner3/landeswein-praemierung-app/internal/infrastructure/problem"
)

// CSRFErrorHandler handles CSRF token validation errors.
func CSRFErrorHandler(app *config.Application) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		app.ErrorLog.Printf("%s\tCSRF token validation failed\n", middleware.GetReqID(r.Context()))
		err := csrf.FailureReason(r)
		p := problem.NewProblemDetails(fmt.Errorf("%w: %s", exception.ErrCsrf, err), http.StatusForbidden, "CSRF Token Invalid", r.RequestURI)
		p.ServeJSON(w)
	})

}
