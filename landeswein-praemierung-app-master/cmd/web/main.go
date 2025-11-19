package main

import (
	"database/sql"
	"flag"
	"fmt"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/joho/godotenv"
	"github.com/soner3/landeswein-praemierung-app/internal/infrastructure/config"
	"github.com/soner3/landeswein-praemierung-app/internal/infrastructure/driver"
	"github.com/soner3/landeswein-praemierung-app/internal/infrastructure/repository"
	"github.com/soner3/landeswein-praemierung-app/internal/infrastructure/security/token"
	"github.com/soner3/landeswein-praemierung-app/internal/interfaces/handler"
	"github.com/soner3/landeswein-praemierung-app/internal/interfaces/routes"
	"github.com/soner3/landeswein-praemierung-app/internal/pkg/util"
)

// version holds the application version information.
const version = "1.0.0"

// serve starts the HTTP server with the given application configuration.
func serve(app *config.Application) error {
	server := http.Server{
		Addr:              fmt.Sprintf(":%d", app.Config.Port),
		Handler:           routes.SetupRoutes(app),
		ReadTimeout:       5 * time.Second,
		IdleTimeout:       10 * time.Second,
		WriteTimeout:      10 * time.Second,
		ReadHeaderTimeout: 10 * time.Second,
	}

	app.InfoLog.Printf("Starting %s server version %s on %s\n", app.Config.ENV, app.Version, server.Addr)

	return server.ListenAndServe()
}

// main is the entry point of the application.
func main() {
	godotenv.Load()
	cfg := &config.Config{}

	flag.IntVar(&cfg.Port, "port", 8080, "API server port")
	flag.IntVar(&cfg.JWTAccessTokenExpiry, "jwt-access-token-expiry", 15, "JWT access token expiry time in minutes")
	flag.IntVar(&cfg.JWTRefreshTokenExpiry, "jwt-refresh-token-expiry", 24, "JWT refresh token expiry time in hours")
	flag.StringVar(&cfg.ENV, "env", "development", "Environment (development|production)")
	flag.StringVar(&cfg.Domain, "domain", "localhost", "Domain")
	flag.StringVar(&cfg.Hostname, "hostname", fmt.Sprintf("http://%s:%d", cfg.Domain, cfg.Port), "Hostname")
	flag.Parse()

	cfg.DSN = os.Getenv("DSN")
	cfg.Secret = os.Getenv("SECRET")

	infoLog := log.New(os.Stdout, "INFO\t", log.Ldate|log.Ltime)
	errorLog := log.New(os.Stdout, "ERROR\t", log.Ldate|log.Ltime|log.Lshortfile)

	app := &config.Application{
		Config:   *cfg,
		Version:  version,
		InfoLog:  infoLog,
		ErrorLog: errorLog,
	}

	db, err := driver.OpenDB(cfg.DSN)
	if err != nil {
		app.ErrorLog.Fatalln(err)
	}
	defer db.Close()

	app.InfoLog.Println("Database connection pool established")

	initDBRepositories(app, db)

	app.InfoLog.Println("Configuration loaded")

	injectStructs(app)

	err = serve(app)
	if err != nil {
		app.ErrorLog.Fatalln(err)
	}
}

func initDBRepositories(app *config.Application, db *sql.DB) {
	app.InfoLog.Println("Initializing repositories")
	tabAdressRepo := repository.NewTabAdressRepository(app, db)
	repository.NewTabAdressRepo(tabAdressRepo)

	app.InfoLog.Println("Repositories initialized")
}

// injectStructs initializes and injects the necessary dependencies into the application.
func injectStructs(app *config.Application) {
	app.InfoLog.Println("Injecting dependencies")

	// Initialize validator
	util.InitValidator()
	app.InfoLog.Println("Validator initialized")

	jwtService := token.NewJWTService(app)

	authRepo := handler.NewAuthRepository(app, jwtService, repository.TabAdressRepo)
	handler.NewAuthHandler(authRepo)

	app.InfoLog.Println("Dependencies injected")
}
