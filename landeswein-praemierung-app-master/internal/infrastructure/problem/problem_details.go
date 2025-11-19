package problem

import (
	"maps"
	"net/http"

	"github.com/soner3/landeswein-praemierung-app/internal/core/exception"
	"github.com/soner3/landeswein-praemierung-app/internal/pkg/util"
)

// ProblemDetails represents a standardized format for error responses in HTTP APIs.
type ProblemDetails struct {
	Type     string `json:"type,omitempty"`
	Status   int    `json:"status,omitempty"`
	Title    string `json:"title,omitempty"`
	Detail   string `json:"detail,omitempty"`
	Instance string `json:"instance,omitempty"`
}

// NewProblemDetails creates a new ProblemDetails instance.
func NewProblemDetails(err error, status int, title, instance string) *ProblemDetails {
	return &ProblemDetails{
		Type:     exception.GetExceptionType(err),
		Status:   status,
		Title:    title,
		Detail:   err.Error(),
		Instance: instance,
	}
}

// ServeJSON writes the ProblemDetails as a JSON response to the http.ResponseWriter.
func (p *ProblemDetails) ServeJSON(w http.ResponseWriter) {
	encoded, err := util.Marshal(p)
	if err != nil {
		http.Error(w, "Failed to encode problem details", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/problem+json")
	w.WriteHeader(p.Status)
	w.Write(encoded)
}

// ServeJSONWithFields writes the ProblemDetails along with additional fields as a JSON response to the http.ResponseWriter.
func (p *ProblemDetails) ServeJSONWithFields(w http.ResponseWriter, fields map[string]any) {
	problemMap := make(map[string]any)

	problemMap["type"] = p.Type
	problemMap["status"] = p.Status
	problemMap["title"] = p.Title
	problemMap["detail"] = p.Detail
	problemMap["instance"] = p.Instance

	maps.Copy(problemMap, fields)

	encoded, err := util.Marshal(problemMap)
	if err != nil {
		http.Error(w, "Failed to encode problem details", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/problem+json")
	w.WriteHeader(p.Status)
	w.Write(encoded)
}
