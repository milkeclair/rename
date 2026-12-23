package main

import (
	"flag"
	"log"

	"github.com/milkeclair/rename/build/resources/generation"
)

func main() {
	version := flag.String("version", "", "Windows product version (X.Y.Z)")
	flag.Parse()

	if err := generation.Generate(generation.Options{ProjectPath: "wails.json", TemplateDir: "build/windows", OutputDir: "build/generated", Version: *version}); err != nil {
		log.Fatal(err)
	}
}
