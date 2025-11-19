package token

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/soner3/landeswein-praemierung-app/internal/core/exception"
	"github.com/soner3/landeswein-praemierung-app/internal/pkg/testutils"
	"github.com/soner3/landeswein-praemierung-app/internal/pkg/util"
)

var jwtService = NewJWTService(testutils.TestApp)

func Test_Validate(t *testing.T) {
	ctx := context.Background()
	id := "test-id"
	validTokenPair, err := jwtService.GenTokenPair(id, ctx)
	if err != nil {
		t.Fatalf("failed to generate token pair: %q", err)
	}

	accessClaims := &Claims{
		RegisteredClaims: jwt.RegisteredClaims{
			Issuer:    jwtService.app.Config.Hostname,
			Subject:   id,
			Audience:  []string{jwtService.app.Config.Hostname},
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(time.Duration(jwtService.app.Config.JWTAccessTokenExpiry) * time.Minute)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			NotBefore: jwt.NewNumericDate(time.Now()),
		},
		TokenType: TokenTypeAccess,
	}

	refreshClaims := &Claims{
		RegisteredClaims: jwt.RegisteredClaims{
			Issuer:    jwtService.app.Config.Hostname,
			Subject:   id,
			Audience:  []string{jwtService.app.Config.Hostname},
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(time.Duration(jwtService.app.Config.JWTRefreshTokenExpiry) * time.Hour)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			NotBefore: jwt.NewNumericDate(time.Now()),
		},
		TokenType: TokenTypeRefresh,
	}

	issuerClaims := &Claims{
		RegisteredClaims: jwt.RegisteredClaims{
			Issuer:    "http://jwtService.app.Config.Hostname",
			Subject:   id,
			Audience:  []string{jwtService.app.Config.Hostname},
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(time.Duration(jwtService.app.Config.JWTAccessTokenExpiry) * time.Minute)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			NotBefore: jwt.NewNumericDate(time.Now()),
		},
		TokenType: TokenTypeAccess,
	}

	issuerToken := jwt.NewWithClaims(jwt.SigningMethodHS256, issuerClaims)
	issuerTokenString, err := issuerToken.SignedString([]byte(jwtService.app.Config.Secret))
	if err != nil {
		t.Fatalf("failed to generate expired token: %q", err)
	}

	testCases := []struct {
		name         string
		token        string
		claims       *Claims
		expTokenType string
		expErr       error
	}{
		{"TestSuccessAccessToken", validTokenPair.AccessToken, accessClaims, TokenTypeAccess, nil},
		{"TestSuccessRefreshToken", validTokenPair.RefreshToken, refreshClaims, TokenTypeRefresh, nil},
		{"TestInvalidTokenType", validTokenPair.RefreshToken, refreshClaims, "access", ErrInvalidTokenType},
		{"TestErrorParse", validTokenPair.AccessToken, nil, "access", ErrFailedToParse},
		{"TestTokenExpired", issuerTokenString, issuerClaims, "access", ErrInvalidIssuer},
	}

	for _, tc := range testCases {
		t.Run(tc.name, func(t *testing.T) {
			if tc.token == "" {
				tc.token = jwt.NewWithClaims(jwt.SigningMethodES256, tc.claims).Raw
			}

			_, err := jwtService.Validate(tc.token, tc.expTokenType, tc.claims)

			if tc.expErr != nil {
				if err == nil {
					t.Errorf("expected %q, got nil", tc.expErr)
				} else if !errors.Is(err, tc.expErr) {
					t.Errorf("expected %q, got %q", tc.expErr, err)
				}
			} else {
				if err != nil {
					t.Errorf("expected nil, got %q", err)
				}
			}

		})

	}

}

func Test_Refresh(t *testing.T) {
	ctx := context.Background()
	id := "test-id"
	validTokenPair, err := jwtService.GenTokenPair(id, ctx)
	if err != nil {
		t.Fatalf("failed to generate token pair: %q", err)
	}

	testCases := []struct {
		name   string
		token  string
		expErr error
	}{
		{"TestSuccess", validTokenPair.RefreshToken, nil},
		{"TestErrJWT", "invalid-token", exception.ErrJWT},
	}

	for _, tc := range testCases {
		t.Run(tc.name, func(t *testing.T) {
			_, err := jwtService.Refresh(tc.token, ctx)

			if tc.expErr != nil {
				if err == nil {
					t.Errorf("expected %q, got nil", tc.expErr)
				} else if !errors.Is(err, tc.expErr) {
					t.Errorf("expected %q, got %q", tc.expErr, err)
				}
			} else {
				if err != nil {
					t.Errorf("expected nil, got %q", err)
				}
			}

		})

	}

}

func Test_GenTokenPair(t *testing.T) {
	ctx := context.Background()
	id := "test-id"
	calls := 0
	oldSignJWTFunc := util.SignJWT

	testCases := []struct {
		name           string
		newSignJWTFunc func(token *jwt.Token, secret []byte) (string, error)
		expErr         error
	}{
		{"TestSuccess", func(token *jwt.Token, secret []byte) (string, error) {
			return oldSignJWTFunc(token, secret)
		}, nil},
		{"TestErrAccessTokenSigning", func(token *jwt.Token, secret []byte) (string, error) {
			return "", errors.New("signing error")
		}, ErrSignToken},

		{"TestErrRefreshTokenSigning", func(token *jwt.Token, secret []byte) (string, error) {
			if calls == 0 {
				calls++
				return oldSignJWTFunc(token, secret)
			} else {
				return "", errors.New("signing error")
			}
		}, ErrSignToken},
	}

	for _, tc := range testCases {
		t.Run(tc.name, func(t *testing.T) {
			util.SignJWT = tc.newSignJWTFunc

			_, err := jwtService.GenTokenPair(id, ctx)

			if tc.expErr != nil {
				if err == nil {
					t.Errorf("expected %q, got nil", tc.expErr)
				} else if !errors.Is(err, tc.expErr) {
					t.Errorf("expected %q, got %q", tc.expErr, err)
				}
			} else {
				if err != nil {
					t.Errorf("expected nil, got %q", err)
				}
			}

		})

	}

}
