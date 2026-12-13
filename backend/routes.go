package main

import (
	"net/http"
)

func registerRoutes() {
	http.HandleFunc("/", DefaultHandler)

	http.HandleFunc("/health", HealthHandler)

	http.HandleFunc("/pokemon", PokemonListHandler)

	http.HandleFunc("/pokemon/{name}", PokemonHandler)
}
