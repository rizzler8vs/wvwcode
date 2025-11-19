package dto

// RefreshResponseDTO represents the response data returned after a successful token refresh.
type RefreshResponseDTO struct {
	AccessToken string `json:"access_token,omitempty"`
}
