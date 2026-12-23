package generation

import (
	"fmt"
	"os"
	"path/filepath"
	"strconv"
	"strings"

	"github.com/milkeclair/rename/build/resources/manifest"
	"github.com/milkeclair/rename/build/resources/product"
	"github.com/milkeclair/rename/build/resources/script"
)

type Options struct{ ProjectPath, TemplateDir, OutputDir, Version string }

func Generate(options Options) error {
	info, err := product.Read(options.ProjectPath)
	if err != nil {
		return err
	}

	if options.Version != "" {
		info.Info.ProductVersion = options.Version
	}

	if err := validateVersion(info.Info.ProductVersion); err != nil {
		return err
	}

	const directoryMode = 0o755
	const fileMode = 0o644

	appManifest, err := manifest.Load(filepath.Join(options.TemplateDir, "wails.exe.manifest"), info)
	if err != nil {
		return err
	}

	resource, err := script.Render(filepath.Join(options.TemplateDir, "rename.rc"), info)
	if err != nil {
		return err
	}

	if err := os.MkdirAll(options.OutputDir, directoryMode); err != nil {
		return err
	}

	if err := os.WriteFile(filepath.Join(options.OutputDir, "rename.manifest"), appManifest, fileMode); err != nil {
		return err
	}

	return os.WriteFile(filepath.Join(options.OutputDir, "rename.rc"), resource, fileMode)
}

func validateVersion(version string) error {
	const componentCount = 3

	parts := strings.Split(version, ".")
	if len(parts) != componentCount {
		return fmt.Errorf("invalid Windows product version %q", version)
	}

	for _, part := range parts {
		if _, err := strconv.ParseUint(part, 10, 16); err != nil || len(part) > 1 && part[0] == '0' {
			return fmt.Errorf("invalid Windows product version %q", version)
		}
	}

	return nil
}
