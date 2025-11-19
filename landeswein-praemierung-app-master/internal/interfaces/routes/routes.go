package routes

import (
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"github.com/go-chi/httprate"
	"github.com/goddtriffin/helmet"
	"github.com/gorilla/csrf"
	"github.com/soner3/landeswein-praemierung-app/internal/infrastructure/config"
	"github.com/soner3/landeswein-praemierung-app/internal/infrastructure/security/filter"
	"github.com/soner3/landeswein-praemierung-app/internal/interfaces/handler"
)

// SetupRoutes initializes and returns the HTTP routes for the application.
func SetupRoutes(app *config.Application) http.Handler {
	app.InfoLog.Println("Setting up routes")
	mux := chi.NewRouter()

	allowedOrigins := []string{app.Config.Hostname}
	trustedOrigins := []string{app.Config.Domain}

	if app.Config.ENV == "development" {
		allowedOrigins = append(allowedOrigins, "http://localhost:3000", "http://localhost:8080")
		trustedOrigins = append(trustedOrigins, "localhost:3000", "localhost:8080")
	}

	// general middleware (Order: Request ID, Real IP, Recovery)
	mux.Use(middleware.RequestID)
	mux.Use(middleware.RealIP)
	mux.Use(middleware.Recoverer)

	// general Security middleware (Order: Security Header, CORS, CSRF)
	mux.Use(helmet.Default().Secure)
	mux.Use(cors.Handler(cors.Options{
		AllowedOrigins:   allowedOrigins,
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type", "X-Csrf-Token"},
		ExposedHeaders:   []string{"Link", "X-Csrf-Token"},
		AllowCredentials: true,
		MaxAge:           300,
	}))
	mux.Use(csrf.Protect(
		[]byte(app.Config.Secret),
		csrf.CookieName(config.CsrfCookieName),
		csrf.Secure(app.Config.ENV == "production"),
		csrf.Path("/"),
		csrf.HttpOnly(false),
		csrf.SameSite(csrf.SameSiteLaxMode),
		csrf.TrustedOrigins(trustedOrigins),
		csrf.ErrorHandler(filter.CSRFErrorHandler(app)),
	))

	// request processing middleware (Order: Content Type, Clean Path, No Cache, Redirect Slashes, Rate Limit)
	mux.Use(middleware.AllowContentType("application/json"))
	mux.Use(middleware.CleanPath)
	mux.Use(middleware.NoCache)
	mux.Use(middleware.RedirectSlashes)
	mux.Use(httprate.LimitByIP(100, 1*time.Minute))

	// application middleware (Order: Logger, Timeout)
	mux.Use(middleware.Logger)
	mux.Use(middleware.Timeout(60 * time.Second))

	mux.Route("/api/v1", func(apiV1Mux chi.Router) {
		// Public routes
		apiV1Mux.Route("/auth", func(authMux chi.Router) {
			authMux.Post("/login", handler.AuthRepo.Login)
			authMux.Post("/logout", handler.AuthRepo.Logout)
			authMux.Post("/refresh", handler.AuthRepo.RefreshToken)
			authMux.Get("/csrf", handler.AuthRepo.CSRFToken)
		})

		// Protected routes
		apiV1Mux.Group(func(protectedMux chi.Router) {
			protectedMux.Use(filter.BearerTokenFilter(app))
			protectedMux.Use(filter.AuthenticatorFilter)

		})
	})

	app.InfoLog.Println("Initialized routes")
	return mux
}
