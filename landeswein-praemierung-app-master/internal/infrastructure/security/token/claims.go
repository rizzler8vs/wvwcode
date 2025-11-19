package token

import "github.com/golang-jwt/jwt/v5"

// Claims represents the JWT claims used for authentication and authorization.
type Claims struct {
	jwt.RegisteredClaims
	TokenType string `json:"token_type,omitempty"`
}
