package token

import (
	"context"
	"fmt"
	"time"

	"github.com/go-chi/chi/v5/middleware"
	"github.com/golang-jwt/jwt/v5"
	"github.com/soner3/landeswein-praemierung-app/internal/core/exception"
	"github.com/soner3/landeswein-praemierung-app/internal/infrastructure/config"
	"github.com/soner3/landeswein-praemierung-app/internal/pkg/util"
)

// Tokens types
const (
	TokenTypeAccess  = "access"
	TokenTypeRefresh = "refresh"
)

// Error definitions
var (
	ErrFailedToParse    = fmt.Errorf("failed to parse token")
	ErrInvalidIssuer    = fmt.Errorf("invalid issuer")
	ErrInvalidTokenType = fmt.Errorf("invalid token type")
	ErrSignToken        = fmt.Errorf("failed to sign token")
)

// JWTService handles JWT token generation and validation.
type JWTService struct {
	app *config.Application
}

// NewJWTService creates a new instance of JWTService.
func NewJWTService(app *config.Application) *JWTService {
	return &JWTService{app: app}
}

// TokenPair represents a pair of access and refresh tokens.
type TokenPair struct {
	AccessToken  string
	RefreshToken string
}

// Mocked for testing purposes.

// GenTokenPair generates a new pair of access and refresh tokens for a given ID.
func (s *JWTService) GenTokenPair(ID string, ctx context.Context) (TokenPair, error) {
	s.app.InfoLog.Printf("%s\tGenerating token pair for: %s\n", middleware.GetReqID(ctx), ID)

	claims := &Claims{
		RegisteredClaims: jwt.RegisteredClaims{
			Issuer:    s.app.Config.Hostname,
			Subject:   ID,
			Audience:  []string{s.app.Config.Hostname},
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(time.Duration(s.app.Config.JWTAccessTokenExpiry) * time.Minute)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			NotBefore: jwt.NewNumericDate(time.Now()),
		},
		TokenType: TokenTypeAccess,
	}

	refreshClaims := &Claims{
		RegisteredClaims: jwt.RegisteredClaims{
			Issuer:    s.app.Config.Hostname,
			Subject:   ID,
			Audience:  []string{s.app.Config.Hostname},
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(time.Duration(s.app.Config.JWTRefreshTokenExpiry) * time.Hour)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			NotBefore: jwt.NewNumericDate(time.Now()),
		},
		TokenType: TokenTypeRefresh,
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	refreshToken := jwt.NewWithClaims(jwt.SigningMethodHS256, refreshClaims)

	signedToken, err := util.SignJWT(token, []byte(s.app.Config.Secret))
	if err != nil {
		s.app.ErrorLog.Printf("%s\tError signing token: %q\n", middleware.GetReqID(ctx), err)
		return TokenPair{}, fmt.Errorf("%w: %w", exception.ErrJWT, ErrSignToken)
	}

	signedRefreshToken, err := util.SignJWT(refreshToken, []byte(s.app.Config.Secret))
	if err != nil {
		s.app.ErrorLog.Printf("%s\tError signing token: %q\n", middleware.GetReqID(ctx), err)
		return TokenPair{}, fmt.Errorf("%w: %w", exception.ErrJWT, ErrSignToken)
	}

	s.app.InfoLog.Printf("%s\tGenerated token pair for: %s\n", middleware.GetReqID(ctx), ID)
	return TokenPair{
		AccessToken:  signedToken,
		RefreshToken: signedRefreshToken,
	}, nil
}

// Refresh generates a new token pair using the provided refresh token.
func (s *JWTService) Refresh(refreshToken string, ctx context.Context) (TokenPair, error) {
	s.app.InfoLog.Printf("%s\tRefreshing token\n", middleware.GetReqID(ctx))
	claims := &Claims{}

	if _, err := s.Validate(refreshToken, TokenTypeRefresh, claims); err != nil {
		s.app.ErrorLog.Printf("%s\tError validating refresh token: %q\n", middleware.GetReqID(ctx), err)
		return TokenPair{}, err
	}
	return s.GenTokenPair(claims.Subject, ctx)
}

// Validate checks the validity of the token claims.
func (s *JWTService) Validate(token, expTokenType string, claims *Claims) (*jwt.Token, error) {
	t, err := jwt.ParseWithClaims(token, claims, func(t *jwt.Token) (any, error) {
		return []byte(s.app.Config.Secret), nil
	})
	if err != nil {
		return nil, fmt.Errorf("%w: %w: %w", exception.ErrJWT, ErrFailedToParse, err)
	}
	if claims.Issuer != s.app.Config.Hostname {
		return nil, fmt.Errorf("%w: %w", exception.ErrJWT, ErrInvalidIssuer)
	}
	if claims.TokenType != expTokenType {
		return nil, fmt.Errorf("%w: %w", exception.ErrJWT, ErrInvalidTokenType)
	}
	return t, nil
}
