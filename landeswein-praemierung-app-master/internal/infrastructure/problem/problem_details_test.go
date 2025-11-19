package problem

import (
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/soner3/landeswein-praemierung-app/internal/core/exception"
	"github.com/soner3/landeswein-praemierung-app/internal/pkg/util"
)

func Test_ServeJSON_ServeJSONWithFields(t *testing.T) {

	testCases := []struct {
		name          string
		p             *ProblemDetails
		expStatusCode int
	}{
		{"Success", NewProblemDetails(exception.ErrNotFound, http.StatusNotFound, "Not Found", "/uri"), http.StatusNotFound},
		{"Fail", NewProblemDetails(exception.ErrNotFound, http.StatusNotFound, "Not Found", "/uri"), http.StatusInternalServerError},
	}

	for _, tc := range testCases {
		t.Run(tc.name, func(t *testing.T) {
			if tc.expStatusCode == http.StatusNotFound {
				recorder := httptest.NewRecorder()
				tc.p.ServeJSON(recorder)
				if recorder.Result().StatusCode != tc.expStatusCode {
					t.Errorf("expected %d, got %d", tc.expStatusCode, recorder.Result().StatusCode)
				}
				recorder = httptest.NewRecorder()
				tc.p.ServeJSONWithFields(recorder, map[string]any{"additional": "info"})
				if recorder.Result().StatusCode != tc.expStatusCode {
					t.Errorf("expected %d, got %d", tc.expStatusCode, recorder.Result().StatusCode)
				}
			} else {
				recorder := httptest.NewRecorder()
				old := util.Marshal
				util.Marshal = func(v any) ([]byte, error) {
					return nil, errors.New("forced error")
				}
				tc.p.ServeJSON(recorder)
				if recorder.Result().StatusCode != tc.expStatusCode {
					t.Errorf("expected %d, got %d", tc.expStatusCode, recorder.Result().StatusCode)
				}

				recorder = httptest.NewRecorder()
				tc.p.ServeJSONWithFields(recorder, map[string]any{"additional": "info"})
				if recorder.Result().StatusCode != tc.expStatusCode {
					t.Errorf("expected %d, got %d", tc.expStatusCode, recorder.Result().StatusCode)
				}
				util.Marshal = old
			}

		})
	}

}
