package repository

import (
	"context"
	"database/sql"
	"errors"
	"fmt"

	"github.com/go-chi/chi/v5/middleware"
	"github.com/soner3/landeswein-praemierung-app/internal/core/exception"
	"github.com/soner3/landeswein-praemierung-app/internal/core/model"
	"github.com/soner3/landeswein-praemierung-app/internal/infrastructure/config"
)

const (
	FindByUsernameQuery = `SELECT adr_id, adr_benutzer, password FROM tab_adresse WHERE adr_benutzer = ?`
)

// TabAdressRepo is the global instance of TabAdressRepository.
var TabAdressRepo *TabAdressRepository

// TabAdressRepository handles operations related to the "tab_adress" table in the database.
type TabAdressRepository struct {
	app *config.Application
	db  *sql.DB
}

// NewTabAdressRepository creates a new instance of TabAdressRepository with the provided application configuration and database connection.
func NewTabAdressRepository(app *config.Application, db *sql.DB) *TabAdressRepository {
	return &TabAdressRepository{app: app, db: db}
}

// NewTabAdressRepo sets the global TabAdressRepo to the provided TabAdressRepository instance.
func NewTabAdressRepo(tabAdressRepo *TabAdressRepository) {
	TabAdressRepo = tabAdressRepo
}

// FindByUsername retrieves a user from the "tab_adress" table by their username.
func (m *TabAdressRepository) FindByUsername(username string, ctx context.Context) (*model.TabAdress, error) {
	m.app.InfoLog.Printf("%s\tFinding user by username: %s", middleware.GetReqID(ctx), username)
	stmt, err := m.db.PrepareContext(ctx, FindByUsernameQuery)
	if err != nil {
		m.app.ErrorLog.Printf("%s\tFailed to prepare query: %s", middleware.GetReqID(ctx), err)
		return nil, fmt.Errorf("%w: failed to prepare query: %w", exception.ErrInternal, err)
	}
	defer stmt.Close()

	var tabAdress model.TabAdress
	err = stmt.QueryRowContext(ctx, username).Scan(&tabAdress.ID, &tabAdress.Username, &tabAdress.Password)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			m.app.InfoLog.Printf("%s\tUser not found: %s", middleware.GetReqID(ctx), username)
			return nil, fmt.Errorf("%w: User nicht gefunden", exception.ErrNotFound)
		}
		m.app.ErrorLog.Printf("%s\tFailed to execute query: %s", middleware.GetReqID(ctx), err)
		return nil, fmt.Errorf("%w: failed to execute query: %w", exception.ErrInternal, err)
	}

	m.app.InfoLog.Printf("%s\tUser found: %s", middleware.GetReqID(ctx), username)
	return &tabAdress, nil
}
