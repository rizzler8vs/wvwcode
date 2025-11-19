package config

// Config holds the configuration settings for the application.
type Config struct {
	Port                  int
	ENV                   string
	DSN                   string
	Secret                string
	Domain                string
	Hostname              string
	JWTAccessTokenExpiry  int
	JWTRefreshTokenExpiry int
}
