package main

import (
	"encoding/json"
	"net/http"
	"net/url"
	"strconv"
	"strings"
)

func DefaultHandler(w http.ResponseWriter, r *http.Request) {
	w.Write([]byte("ok"))
}

func HealthHandler(w http.ResponseWriter, r *http.Request) {
	w.Write([]byte("ok"))
}

func PokemonListHandler(w http.ResponseWriter, r *http.Request) {
	const pageSize = 20
	query := strings.ToLower(strings.TrimSpace(r.URL.Query().Get("q")))
	pokemonType := strings.ToLower(strings.TrimSpace(r.URL.Query().Get("type")))
	if pokemonType == "all" {
		pokemonType = ""
	}

	offset := 0
	if value := r.URL.Query().Get("offset"); value != "" {
		number, err := strconv.Atoi(value)
		if err != nil || number < 0 {
			http.Error(w, "Invalid offset", http.StatusBadRequest)
			return
		}
		offset = number
	}

	pokemonURL := "https://pokeapi.co/api/v2/pokemon/?limit=" + strconv.Itoa(pageSize) + "&offset=" + strconv.Itoa(offset)
	if query != "" {
		pokemonURL = "https://pokeapi.co/api/v2/pokemon/?limit=10000&offset=0"
	}
	if pokemonType != "" {
		pokemonURL = "https://pokeapi.co/api/v2/type/" + url.PathEscape(pokemonType) + "/"
	}
	resp, err := http.Get(pokemonURL)

	if err != nil {
		http.Error(w, "Could not reach PokeAPI", http.StatusBadGateway)
		return
	}

	defer resp.Body.Close()

	if pokemonType != "" && resp.StatusCode == http.StatusNotFound {
		http.Error(w, "Pokemon type not found", http.StatusBadRequest)
		return
	}
	if resp.StatusCode != http.StatusOK {
		http.Error(w, "PokeAPI returned an error", http.StatusBadGateway)
		return
	}

	var pokemon PokemonListResponse
	decoder := json.NewDecoder(resp.Body)
	if pokemonType != "" {
		var typeData PokeAPITypeResponse
		if err := decoder.Decode(&typeData); err != nil {
			http.Error(w, "Could not read Pokemon type data", http.StatusBadGateway)
			return
		}
		pokemon.Results = make([]PokemonListItem, 0, len(typeData.Pokemon))
		for _, item := range typeData.Pokemon {
			pokemon.Results = append(pokemon.Results, item.Pokemon)
		}
	} else if err := decoder.Decode(&pokemon); err != nil {
		http.Error(w, "Could not read Pokemon data", http.StatusBadGateway)
		return
	}

	if query != "" || pokemonType != "" {
		matches := pokemon.Results[:0]
		for _, item := range pokemon.Results {
			if strings.Contains(strings.ToLower(item.Name), query) {
				matches = append(matches, item)
			}
		}

		start := min(offset, len(matches))
		end := min(start+pageSize, len(matches))
		pokemon.Results = matches[start:end]

		pokemon.Next = nil
		if end < len(matches) {
			params := url.Values{
				"offset": {strconv.Itoa(end)},
			}
			if query != "" {
				params.Set("q", query)
			}
			if pokemonType != "" {
				params.Set("type", pokemonType)
			}
			next := "/pokemon?" + params.Encode()
			pokemon.Next = &next
		}
	}

	w.Header().Set("Content-type", "application/json")
	json.NewEncoder(w).Encode(pokemon)
}

func PokemonHandler(w http.ResponseWriter, r *http.Request) {
	name := r.PathValue("name")
	pokemonURL := "https://pokeapi.co/api/v2/pokemon/" + url.PathEscape(name)

	resp, err := http.Get(pokemonURL)
	if err != nil {
		http.Error(w, "Could not reach PokeAPI", http.StatusBadGateway)
		return
	}

	defer resp.Body.Close()

	if resp.StatusCode == http.StatusNotFound {
		http.Error(w, "Pokemon not found", http.StatusNotFound)
		return
	}

	if resp.StatusCode != http.StatusOK {
		http.Error(w, "PokeAPI returned an error", http.StatusBadGateway)
		return
	}

	var detail PokeAPIDetail
	if err := json.NewDecoder(resp.Body).Decode(&detail); err != nil {
		http.Error(w, "Could not read Pokemon data", http.StatusBadGateway)
		return
	}

	pokemon := PokemonResponse{
		ID:       detail.ID,
		Name:     detail.Name,
		ImageURL: detail.Sprites.FrontDefault,
		Height:   detail.Height,
		Weight:   detail.Weight,
	}

	for _, item := range detail.Types {
		pokemon.Types = append(pokemon.Types, item.Type.Name)
	}

	for _, item := range detail.Stats {
		pokemon.Stats = append(pokemon.Stats, PokemonStat{
			Name:  item.Stat.Name,
			Value: item.BaseStat,
		})
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(pokemon)
}
