package util

import (
	"fmt"
	"strings"

	"github.com/go-playground/validator/v10"
)

// Validator is the global validator instance
var Validator *validator.Validate

// InitValidator initializes the global validator instance
func InitValidator() {
	Validator = validator.New()
}

// ValidateStruct validates a struct and returns validation errors in a map format
func ValidateStruct(s any) (bool, map[string]string) {
	if Validator == nil {
		InitValidator()
	}

	err := Validator.Struct(s)
	if err == nil {
		return true, nil
	}

	validationErrors := make(map[string]string)

	for _, err := range err.(validator.ValidationErrors) {
		field := strings.ToLower(err.Field())
		tag := err.Tag()
		value := err.Param()

		switch tag {
		case "required":
			validationErrors[field] = fmt.Sprintf("Das Feld '%s' ist erforderlich", field)
		case "min":
			validationErrors[field] = fmt.Sprintf("Das Feld '%s' muss mindestens %s Zeichen lang sein", field, value)
		case "max":
			validationErrors[field] = fmt.Sprintf("Das Feld '%s' darf maximal %s Zeichen lang sein", field, value)
		case "email":
			validationErrors[field] = fmt.Sprintf("Das Feld '%s' muss eine gültige E-Mail-Adresse sein", field)
		case "numeric":
			validationErrors[field] = fmt.Sprintf("Das Feld '%s' muss eine Zahl sein", field)
		case "number":
			validationErrors[field] = fmt.Sprintf("Das Feld '%s' muss eine Zahl sein", field)
		case "gt":
			validationErrors[field] = fmt.Sprintf("Das Feld '%s' muss größer als %s sein", field, value)
		case "gte":
			validationErrors[field] = fmt.Sprintf("Das Feld '%s' muss größer oder gleich %s sein", field, value)
		case "lt":
			validationErrors[field] = fmt.Sprintf("Das Feld '%s' muss kleiner als %s sein", field, value)
		case "lte":
			validationErrors[field] = fmt.Sprintf("Das Feld '%s' muss kleiner oder gleich %s sein", field, value)
		case "boolean":
			validationErrors[field] = fmt.Sprintf("Das Feld '%s' muss ein Wahrheitswert (true/false) sein", field)
		case "bool":
			validationErrors[field] = fmt.Sprintf("Das Feld '%s' muss ein Wahrheitswert (true/false) sein", field)
		case "float":
			validationErrors[field] = fmt.Sprintf("Das Feld '%s' muss eine Kommazahl sein", field)
		default:
			validationErrors[field] = fmt.Sprintf("Das Feld '%s' ist ungültig", field)
		}
	}

	return false, validationErrors
}
