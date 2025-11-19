package ports

import (
	"context"

	"github.com/soner3/landeswein-praemierung-app/internal/core/model"
)

type TabAdressPort interface {
	FindByUsername(username string, ctx context.Context) (*model.TabAdress, error)
}
