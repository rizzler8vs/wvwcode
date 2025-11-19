package handler

import (
	"errors"
	"fmt"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5/middleware"
	"github.com/gorilla/csrf"
	"github.com/soner3/landeswein-praemierung-app/internal/core/exception"
	"github.com/soner3/landeswein-praemierung-app/internal/core/ports"
	"github.com/soner3/landeswein-praemierung-app/internal/infrastructure/config"
	"github.com/soner3/landeswein-praemierung-app/internal/infrastructure/problem"
	"github.com/soner3/landeswein-praemierung-app/internal/infrastructure/security/token"
	"github.com/soner3/landeswein-praemierung-app/internal/interfaces/dto"
	"github.com/soner3/landeswein-praemierung-app/internal/pkg/util"
	"golang.org/x/crypto/bcrypt"
)

// AuthRepo is the global instance of AuthRepository.
var AuthRepo *AuthRepository

// AuthRepository handles authentication-related HTTP requests.
type AuthRepository struct {
	app           *config.Application
	jwtService    *token.JWTService
	tabAdressPort ports.TabAdressPort
}

// NewAuthRepository creates a new instance of AuthRepository with the provided application configuration.
func NewAuthRepository(app *config.Application, jwtService *token.JWTService, tabAdressRepo ports.TabAdressPort) *AuthRepository {
	return &AuthRepository{app: app, jwtService: jwtService, tabAdressPort: tabAdressRepo}
}

// NewAuthHandler sets the global AuthRepo to the provided AuthRepository instance.
func NewAuthHandler(authRepo *AuthRepository) {
	AuthRepo = authRepo
}

// Login handles user login requests.
func (m *AuthRepository) Login(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	m.app.InfoLog.Printf("%s\tLogin started\n", middleware.GetReqID(ctx))
	var loginRequest dto.LoginRequestDTO
	err := util.Decode(r.Body, &loginRequest)
	if err != nil {
		m.app.ErrorLog.Printf("%s\tError decoding request\n", middleware.GetReqID(ctx))
		prob := problem.NewProblemDetails(fmt.Errorf("%w: failed to decode request", exception.ErrEncoding), http.StatusBadRequest, "Decode Error", r.RequestURI)
		prob.ServeJSON(w)
		return
	}

	isValid, validationErrors := util.ValidateStruct(loginRequest)
	if !isValid {
		m.app.ErrorLog.Printf("%s\tValidation failed: %v\n", middleware.GetReqID(ctx), validationErrors)
		prob := problem.NewProblemDetails(fmt.Errorf("%w: Felder Validierung fehlgeschlagen", exception.ErrValidation), http.StatusBadRequest, "Validation Error", r.RequestURI)
		extraFields := map[string]any{
			"errors": validationErrors,
		}
		prob.ServeJSONWithFields(w, extraFields)
		return
	}

	user, err := m.tabAdressPort.FindByUsername(loginRequest.Username, ctx)
	if err != nil {
		m.app.ErrorLog.Printf("%s\tError finding user: %q\n", middleware.GetReqID(ctx), err)
		if errors.Is(err, exception.ErrNotFound) {
			prob := problem.NewProblemDetails(err, http.StatusNotFound, "User Not Found", r.RequestURI)
			prob.ServeJSON(w)
			return
		} else {
			prob := problem.NewProblemDetails(err, http.StatusInternalServerError, "User Error", r.RequestURI)
			prob.ServeJSON(w)
			return
		}

	}

	err = bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(loginRequest.Password))
	if err != nil {
		m.app.ErrorLog.Printf("%s\tError comparing passwords: %q\n", middleware.GetReqID(ctx), err)
		prob := problem.NewProblemDetails(fmt.Errorf("%w: Passwort ungültig", exception.ErrBadCredentials), http.StatusBadRequest, "Invalid Credentials", r.RequestURI)
		prob.ServeJSON(w)
		return
	}

	tokenPair, err := m.jwtService.GenTokenPair(user.Username, ctx)
	if err != nil {
		m.app.ErrorLog.Printf("%s\tError generating token pair: %q\n", middleware.GetReqID(ctx), err)
		prob := problem.NewProblemDetails(err, http.StatusInternalServerError, "JWT Error", r.RequestURI)
		prob.ServeJSON(w)
		return
	}

	res, err := util.Marshal(dto.LoginResponseDTO{AccessToken: tokenPair.AccessToken})
	if err != nil {
		m.app.ErrorLog.Printf("%s\tError encoding response: %q\n", middleware.GetReqID(ctx), err)
		prob := problem.NewProblemDetails(fmt.Errorf("%w: failed to encode response", exception.ErrEncoding), http.StatusInternalServerError, "Encode Error", r.RequestURI)
		prob.ServeJSON(w)
		return
	}

	refreshCookie := &http.Cookie{
		Name:     config.RefreshCookieName,
		Value:    tokenPair.RefreshToken,
		HttpOnly: true,
		Secure:   m.app.Config.ENV == "production",
		SameSite: http.SameSiteLaxMode,
		Path:     "/",
		MaxAge:   int(time.Duration(m.app.Config.JWTRefreshTokenExpiry) * time.Hour / time.Second),
	}

	isAuthCookie := &http.Cookie{
		Name:     config.IsAuthCookieName,
		Value:    "true",
		HttpOnly: false,
		Secure:   m.app.Config.ENV == "production",
		SameSite: http.SameSiteLaxMode,
		Path:     "/",
		MaxAge:   int(time.Duration(m.app.Config.JWTRefreshTokenExpiry) * time.Hour / time.Second),
	}

	http.SetCookie(w, refreshCookie)
	http.SetCookie(w, isAuthCookie)

	m.app.InfoLog.Printf("%s\tLogin successful\n", middleware.GetReqID(ctx))
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	w.Write(res)
}

// Logout handles user logout requests.
func (m *AuthRepository) Logout(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	m.app.InfoLog.Printf("%s\tLogout started\n", middleware.GetReqID(ctx))
	refreshCookie := &http.Cookie{
		Name:     config.RefreshCookieName,
		Value:    "",
		HttpOnly: true,
		Secure:   m.app.Config.ENV == "production",
		SameSite: http.SameSiteLaxMode,
		Path:     "/",
		MaxAge:   -1,
	}

	isAuthCookie := &http.Cookie{
		Name:     config.IsAuthCookieName,
		Value:    "false",
		HttpOnly: false,
		Secure:   m.app.Config.ENV == "production",
		SameSite: http.SameSiteLaxMode,
		Path:     "/",
		MaxAge:   -1,
	}

	http.SetCookie(w, refreshCookie)
	http.SetCookie(w, isAuthCookie)
	m.app.InfoLog.Printf("%s\tLogout successful\n", middleware.GetReqID(ctx))
	w.WriteHeader(http.StatusNoContent)
}

// RefreshToken handles token refresh requests.
func (m *AuthRepository) RefreshToken(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	m.app.InfoLog.Printf("%s\tRefresh token flow started\n", middleware.GetReqID(ctx))
	cookie, err := r.Cookie(config.RefreshCookieName)
	if err != nil {
		m.app.ErrorLog.Printf("%s\tNo refresh token cookie found: %q\n", middleware.GetReqID(ctx), err)
		prob := problem.NewProblemDetails(fmt.Errorf("%w: no refresh token cookie found", exception.ErrNotFound), http.StatusNotFound, "Not Found", r.RequestURI)
		prob.ServeJSON(w)
		return
	}

	tokenPair, err := m.jwtService.Refresh(cookie.Value, ctx)
	if err != nil {
		m.app.ErrorLog.Printf("%s\tError refreshing token: %q\n", middleware.GetReqID(ctx), err)
		prob := problem.NewProblemDetails(err, http.StatusUnauthorized, "Unauthorized", r.RequestURI)
		prob.ServeJSON(w)
		return
	}

	res, err := util.Marshal(dto.RefreshResponseDTO{AccessToken: tokenPair.AccessToken})
	if err != nil {
		m.app.ErrorLog.Printf("%s\tError encoding response: %q\n", middleware.GetReqID(ctx), err)
		prob := problem.NewProblemDetails(fmt.Errorf("%w: failed to encode response", exception.ErrEncoding), http.StatusInternalServerError, "Encoding Error", r.RequestURI)
		prob.ServeJSON(w)
		return
	}

	refreshCookie := &http.Cookie{
		Name:     config.RefreshCookieName,
		Value:    tokenPair.RefreshToken,
		HttpOnly: true,
		Secure:   m.app.Config.ENV == "production",
		SameSite: http.SameSiteLaxMode,
		Path:     "/",
		MaxAge:   int(time.Duration(m.app.Config.JWTRefreshTokenExpiry) * time.Hour / time.Second),
	}

	isAuthCookie := &http.Cookie{
		Name:     config.IsAuthCookieName,
		Value:    "true",
		HttpOnly: false,
		Secure:   m.app.Config.ENV == "production",
		SameSite: http.SameSiteLaxMode,
		Path:     "/",
		MaxAge:   int(time.Duration(m.app.Config.JWTRefreshTokenExpiry) * time.Hour / time.Second),
	}

	http.SetCookie(w, refreshCookie)
	http.SetCookie(w, isAuthCookie)

	m.app.InfoLog.Printf("%s\tToken refreshed successfully\n", middleware.GetReqID(ctx))
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	w.Write(res)
}

// CSRFToken handles CSRF token requests.
func (m *AuthRepository) CSRFToken(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	m.app.InfoLog.Printf("%s\tCSRF token request started\n", middleware.GetReqID(ctx))

	w.Header().Set("X-CSRF-Token", csrf.Token(r))

	m.app.InfoLog.Printf("%s\tCSRF token sent successfully\n", middleware.GetReqID(ctx))
	w.WriteHeader(http.StatusNoContent)
}
