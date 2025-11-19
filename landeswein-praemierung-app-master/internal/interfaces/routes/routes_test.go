package routes

import (
	"net/http"
	"strings"
	"testing"

	"github.com/go-chi/chi/v5"
	"github.com/soner3/landeswein-praemierung-app/internal/pkg/testutils"
)

func Test_SetupRoutes(t *testing.T) {
	testCases := []struct {
		name   string
		path   string
		method string
	}{
		{"Test GET /api/v1/auth/csrf", "/api/v1/auth/csrf", "GET"},
		{"Test POST /api/v1/auth/login", "/api/v1/auth/login", "POST"},
		{"Test POST /api/v1/auth/logout", "/api/v1/auth/logout", "POST"},
		{"Test POST /api/v1/auth/refresh", "/api/v1/auth/refresh", "POST"},
	}

	mux := SetupRoutes(testutils.TestApp)

	chiRoutes := mux.(chi.Routes)

	for _, tc := range testCases {
		t.Run(tc.name, func(t *testing.T) {
			if !checkRouteExists(chiRoutes, tc.method, tc.path) {
				t.Errorf("expected route %s\t%s to exist, but it did not", tc.method, tc.path)
			}
		})
	}

}

func checkRouteExists(r chi.Routes, meth, path string) bool {
	exists := false
	chi.Walk(r, func(method, route string, handler http.Handler, middlewares ...func(http.Handler) http.Handler) error {
		if strings.EqualFold(method, meth) && strings.EqualFold(route, path) {
			exists = true
		}

		return nil

	})

	return exists
}
