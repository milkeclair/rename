package fileops_test

import (
	"os"
	"path/filepath"
	"reflect"
	"testing"

	f "github.com/milkeclair/rename/backend/internal/fileops"
	s "github.com/milkeclair/rename/backend/tests/support"
)

func TestInputFiles(t *testing.T) {
	dir := t.TempDir()

	path := s.Write(t, s.File{Directory: dir, Name: "a.txt", Content: "a"})
	if err := os.Mkdir(filepath.Join(dir, "child"), 0o700); err != nil {
		t.Fatal(err)
	}

	s.Write(t, s.File{Directory: filepath.Join(dir, "child"), Name: "nested", Content: "nested"})

	for _, input := range []string{dir, path} {
		got, err := f.InputFiles(input)
		if err != nil || !reflect.DeepEqual(got, []string{path}) {
			t.Fatalf("%v %v", got, err)
		}
	}

	if _, err := f.InputFiles(filepath.Join(dir, "missing")); err == nil {
		t.Fatal("missing accepted")
	}
}

func TestChildDirectories(t *testing.T) {
	parent := t.TempDir()
	first := filepath.Join(parent, "1")

	second := filepath.Join(parent, "2")
	for _, dir := range []string{second, first} {
		if err := os.Mkdir(dir, 0o700); err != nil {
			t.Fatal(err)
		}
	}

	file := s.Write(t, s.File{Directory: parent, Name: "root.jpg", Content: "root"})

	got, err := f.ChildDirectories(parent)
	if err != nil || !reflect.DeepEqual(got, []string{first, second}) {
		t.Fatalf("%v %v", got, err)
	}

	for _, input := range []string{file, filepath.Join(parent, "missing"), ""} {
		if _, err := f.ChildDirectories(input); err == nil {
			t.Fatalf("accepted %q", input)
		}
	}

	empty, err := f.ChildDirectories(t.TempDir())
	if err != nil || empty == nil || len(empty) != 0 {
		t.Fatalf("%v %v", empty, err)
	}
}

func TestInspectFile(t *testing.T) {
	dir := t.TempDir()
	path := s.Write(t, s.File{Directory: dir, Name: "a.txt", Content: "a"})

	info, err := os.Stat(path)
	if err != nil {
		t.Fatal(err)
	}

	got, err := f.InspectFile(path)

	want := f.File{Path: path, Name: "a.txt", Directory: dir, CreatedAt: f.CreationTime(info).UnixMilli()}
	if err != nil || got != want {
		t.Fatalf("%+v %v", got, err)
	}

	for _, input := range []string{dir, filepath.Join(dir, "missing")} {
		if _, err := f.InspectFile(input); err == nil {
			t.Fatalf("accepted %s", input)
		}
	}
}
