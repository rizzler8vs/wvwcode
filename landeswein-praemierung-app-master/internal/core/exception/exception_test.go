package exception

import "testing"

func Test_GetExceptionType(t *testing.T) {
	testCases := []struct {
		name string
		err  error
		exp  string
	}{
		{"BadCredentials", ErrBadCredentials, "/errors/bad-credentials"},
		{"JWT", ErrJWT, "/errors/jwt"},
		{"Csrf", ErrCsrf, "/errors/csrf"},
		{"Encoding", ErrEncoding, "/errors/encoding"},
		{"Auth", ErrAuth, "/errors/auth"},
		{"NotFound", ErrNotFound, "/errors/not-found"},
		{"Unknown", nil, "/errors/unknown-server-error"},
	}

	for _, tc := range testCases {
		t.Run(tc.name, func(t *testing.T) {
			typeString := GetExceptionType(tc.err)
			if typeString != tc.exp {
				t.Errorf("expected %s, got %s", tc.exp, typeString)
			}

		})
	}

}
