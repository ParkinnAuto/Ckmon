package main

type PokemonListResponse struct {
	Results []PokemonListItem `json:"results"`

	Next *string `json:"next"`
}

type PokemonListItem struct {
	Name string `json:"name"`
	URL  string `json:"url"`
}

type PokeAPITypeResponse struct {
	Pokemon []struct {
		Pokemon PokemonListItem `json:"pokemon"`
	} `json:"pokemon"`
}

type PokemonResponse struct {
	ID       int           `json:"id"`
	Name     string        `json:"name"`
	ImageURL string        `json:"imageUrl"`
	Height   int           `json:"height"`
	Weight   int           `json:"weight"`
	Types    []string      `json:"types"`
	Stats    []PokemonStat `json:"stats"`
}

type PokemonStat struct {
	Name  string `json:"name"`
	Value int    `json:"value"`
}

type PokeAPIDetail struct {
	ID      int    `json:"id"`
	Name    string `json:"name"`
	Height  int    `json:"height"`
	Weight  int    `json:"weight"`
	Sprites struct {
		FrontDefault string `json:"front_default"`
	} `json:"sprites"`
	Types []struct {
		Type struct {
			Name string `json:"name"`
		} `json:"type"`
	} `json:"types"`

	Stats []struct {
		BaseStat int `json:"base_stat"`
		Stat     struct {
			Name string `json:"name"`
		} `json:"stat"`
	} `json:"stats"`
}
