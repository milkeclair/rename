package support

import (
	"os"
	"path/filepath"
	"testing"
)

type File struct{ Directory, Name, Content string }

func Write(t *testing.T, file File) string {
	t.Helper()

	const permissions = 0o600

	path := filepath.Join(file.Directory, file.Name)
	if err := os.WriteFile(path, []byte(file.Content), permissions); err != nil {
		t.Fatal(err)
	}

	return path
}

func Read(t *testing.T, path string) string {
	t.Helper()

	contents, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}

	return string(contents)
}

func Missing(t *testing.T, path string) {
	t.Helper()

	if _, err := os.Stat(path); !os.IsNotExist(err) {
		t.Fatalf("expected missing %s, got %v", path, err)
	}
}
