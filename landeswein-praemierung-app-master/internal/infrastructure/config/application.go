package config

import (
	"log"
)

// Application holds the application-wide dependencies and settings.
type Application struct {
	Config   Config
	InfoLog  *log.Logger
	ErrorLog *log.Logger
	Version  string
}
