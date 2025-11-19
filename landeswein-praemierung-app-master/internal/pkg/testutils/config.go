package testutils

import (
	"log"
	"os"

	"github.com/soner3/landeswein-praemierung-app/internal/infrastructure/config"
)

// TestApp is a global struct for tests that use config.Application
var TestApp = &config.Application{
	Config: config.Config{
		Port:                  8080,
		ENV:                   "development",
		DSN:                   "",
		Secret:                "6aa710926049528a9c073681c7f9c4bac3983f8fa7450f989093aa80fc9ab0cc",
		Domain:                "localhost",
		Hostname:              "http://localhost:8080",
		JWTAccessTokenExpiry:  15,
		JWTRefreshTokenExpiry: 24,
	},
	InfoLog:  log.New(os.Stdout, "INFO\t", log.Ldate|log.Ltime),
	ErrorLog: log.New(os.Stderr, "ERROR\t", log.Ldate|log.Ltime|log.Lshortfile),
	Version:  "test-v1.0.0",
}
