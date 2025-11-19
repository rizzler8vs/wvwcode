package exception

import (
	"errors"
)

// Predefined application errors.
var (
	ErrBadCredentials = errors.New("bad credentials")
	ErrJWT            = errors.New("jwt error")
	ErrCsrf           = errors.New("csrf error")
	ErrEncoding       = errors.New("encoding error")
	ErrNotFound       = errors.New("not found")
	ErrAuth           = errors.New("authentication error")
	ErrInternal       = errors.New("internal server error")
	ErrValidation     = errors.New("validation error")
)

// GetExceptionType returns a string representation of the error type.
func GetExceptionType(err error) string {
	switch {
	case errors.Is(err, ErrBadCredentials):
		return "/errors/bad-credentials"
	case errors.Is(err, ErrJWT):
		return "/errors/jwt"
	case errors.Is(err, ErrCsrf):
		return "/errors/csrf"
	case errors.Is(err, ErrEncoding):
		return "/errors/encoding"
	case errors.Is(err, ErrNotFound):
		return "/errors/not-found"
	case errors.Is(err, ErrAuth):
		return "/errors/auth"
	case errors.Is(err, ErrInternal):
		return "/errors/internal-server-error"
	case errors.Is(err, ErrValidation):
		return "/errors/validation"
	default:
		return "/errors/unknown-server-error"
	}
}
