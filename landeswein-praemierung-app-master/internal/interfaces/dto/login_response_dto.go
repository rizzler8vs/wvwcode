package dto

// LoginResponseDTO represents the response data returned after a successful login.
type LoginResponseDTO struct {
	AccessToken string `json:"access_token,omitempty"`
}
