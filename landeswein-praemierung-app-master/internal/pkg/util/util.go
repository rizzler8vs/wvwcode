package util

import (
	"encoding/json"
	"io"

	"github.com/golang-jwt/jwt/v5"
)

// Marshal is a mockable interface for json.Marshal
var Marshal = json.Marshal

// Unmarshal is a mockable interface for json.NewDecoder(r).Decode(v)
var Decode = func(r io.Reader, v any) error {
	return json.NewDecoder(r).Decode(v)
}

// SignJWT is a mockable interface for jwt.Token.SignedString
var SignJWT = func(token *jwt.Token, secret []byte) (string, error) {
	return token.SignedString(secret)
}
