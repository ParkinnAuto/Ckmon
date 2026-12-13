package main

import (
	"log"
	"net/http"
)

func main() {
	registerRoutes()

	log.Println("Starting server at http://127.0.0.1:8080/health")
	log.Fatal(http.ListenAndServe("127.0.0.1:8080", nil))
}
