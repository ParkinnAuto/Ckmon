package main

import (
	"log"
	"net/http"
	"os"
)

func main() {
	registerRoutes()

	addr := os.Getenv("BACKEND_ADDRESS")
	if addr == "" {
		addr = "127.0.0.1:5001"
	}

	log.Printf("Starting server at http://%s/health", addr)
	log.Fatal(http.ListenAndServe(addr, nil))
}
