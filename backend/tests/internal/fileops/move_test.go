package fileops_test

import (
	"errors"
	"os"
	"path/filepath"
	"testing"
	"time"

	f "github.com/milkeclair/rename/backend/internal/fileops"
	s "github.com/milkeclair/rename/backend/tests/support"
)

func TestMove(t *testing.T) {
	dir := t.TempDir()
	source := s.Write(t, s.File{Directory: dir, Name: "a", Content: "content"})
	destination := filepath.Join(dir, "b")

	outcome, err := f.Move(source, destination)
	if err != nil || !outcome.DestinationCreated || s.Read(t, destination) != "content" {
		t.Fatalf("%+v %v", outcome, err)
	}

	s.Missing(t, source)
	source = s.Write(t, s.File{Directory: dir, Name: "a", Content: "source"})

	outcome, err = f.Move(source, destination)
	if err == nil || outcome.DestinationCreated || s.Read(t, source) != "source" || s.Read(t, destination) != "content" {
		t.Fatal("overwrite")
	}
}

func TestCopyAndRemove(t *testing.T) {
	dir := t.TempDir()
	source := s.Write(t, s.File{Directory: dir, Name: "a", Content: "content"})
	destination := filepath.Join(dir, "b")

	outcome, err := f.CopyAndRemove(source, destination)
	if err != nil || !outcome.DestinationCreated || s.Read(t, destination) != "content" {
		t.Fatalf("%+v %v", outcome, err)
	}

	s.Missing(t, source)
	source = s.Write(t, s.File{Directory: dir, Name: "a", Content: "source"})

	outcome, err = f.CopyAndRemove(source, destination)
	if err == nil || outcome.DestinationCreated || s.Read(t, source) != "source" {
		t.Fatal("collision not preserved")
	}

	files, err := os.ReadDir(dir)
	if err != nil || len(files) != 2 {
		t.Fatalf("temporary left: %v %v", files, err)
	}
}

func TestPrepareCopy(t *testing.T) {
	dir := t.TempDir()
	source := s.Write(t, s.File{Directory: dir, Name: "a", Content: "content"})

	setTimestamp(t, source)

	input, output := copyFiles(t, source)

	if err := f.PrepareCopy(input, output); err != nil {
		t.Fatal(err)
	}

	verifyCopy(t, output)

	if err := input.Close(); err != nil {
		t.Fatal(err)
	}

	if err := f.PrepareCopy(input, output); err == nil {
		t.Fatal("closed input accepted")
	}
}

func TestCopyVerified(t *testing.T) {
	for _, size := range []int64{3, 4} {
		dir := t.TempDir()
		source := s.Write(t, s.File{Directory: dir, Name: "a", Content: "abc"})

		input, output := copyFiles(t, source)

		err := f.CopyVerified(f.Copy{Input: input, Output: output, Size: size})
		if (err == nil) != (size == 3) {
			t.Fatalf("size=%d err=%v", size, err)
		}
	}
}

func TestVerifySource(t *testing.T) {
	dir := t.TempDir()
	source := s.Write(t, s.File{Directory: dir, Name: "a", Content: "abc"})

	before, err := os.Stat(source)
	if err != nil {
		t.Fatal(err)
	}

	if err := f.VerifySource(source, before); err != nil {
		t.Fatal(err)
	}

	s.Write(t, s.File{Directory: dir, Name: "a", Content: "changed"})

	if err := f.VerifySource(source, before); err == nil {
		t.Fatal("changed content accepted")
	}

	if err := os.Remove(source); err != nil {
		t.Fatal(err)
	}

	if err := f.VerifySource(source, before); err == nil {
		t.Fatal("missing file accepted")
	}
}

func verifyCopy(t *testing.T, output *os.File) {
	t.Helper()
	stamp := time.Unix(1700000000, 0)

	info, err := output.Stat()
	if err != nil {
		t.Fatal(err)
	}

	if !info.ModTime().Equal(stamp) || s.Read(t, output.Name()) != "content" {
		t.Fatal("content/time mismatch")
	}
}

func setTimestamp(t *testing.T, path string) {
	t.Helper()

	stamp := time.Unix(1700000000, 0)
	if err := os.Chtimes(path, stamp, stamp); err != nil {
		t.Fatal(err)
	}
}

func copyFiles(t *testing.T, source string) (*os.File, *os.File) {
	t.Helper()

	input, err := os.Open(source)
	if err != nil {
		t.Fatal(err)
	}

	t.Cleanup(func() {
		if err := input.Close(); err != nil && !errors.Is(err, os.ErrClosed) {
			t.Error(err)
		}
	})

	output, err := os.Create(filepath.Join(filepath.Dir(source), "b"))
	if err != nil {
		t.Fatal(err)
	}

	t.Cleanup(func() {
		if err := output.Close(); err != nil {
			t.Error(err)
		}
	})

	return input, output
}
