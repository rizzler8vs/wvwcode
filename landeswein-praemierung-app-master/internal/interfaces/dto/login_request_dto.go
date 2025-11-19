package dto

// LoginRequestDTO represents the data transfer object for user login requests.
type LoginRequestDTO struct {
	Username string `json:"username" validate:"required,min=1,max=255" example:"username"`
	Password string `json:"password" validate:"required,min=1,max=255" example:"password"`
}
