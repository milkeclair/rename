package scenarios_test

import (
	"os"
	"path/filepath"
	"testing"
	"time"

	f "github.com/milkeclair/rename/backend/internal/fileops"
	r "github.com/milkeclair/rename/backend/internal/renamer"
	s "github.com/milkeclair/rename/backend/tests/support"
)

func TestCrossVolumeRename(t *testing.T) {
	destination := secondDrive(t)
	source := s.Write(t, s.File{Directory: t.TempDir(), Name: "a.txt", Content: "cross-volume-content"})

	stamp := time.Unix(1700000000, 0)
	if err := os.Chtimes(source, stamp, stamp); err != nil {
		t.Fatal(err)
	}

	before, err := os.Stat(source)
	if err != nil {
		t.Fatal(err)
	}

	target := filepath.Join(destination, "0001.txt")
	if err := f.RenameNoReplace(source, target); !f.IsCrossDevice(err) {
		t.Fatalf("different drive required: %v", err)
	}

	executeMove(t, r.Request{Paths: []string{source}, Pattern: "{番号:0000}", Start: 1, OutputDir: destination})

	if s.Read(t, target) != "cross-volume-content" {
		t.Fatal("content mismatch")
	}

	s.Missing(t, source)

	checkTimes(t, fileTimes{destination, before})
}

type fileTimes struct {
	directory string
	before    os.FileInfo
}

func checkTimes(t *testing.T, files fileTimes) {
	t.Helper()
	before := files.before

	root, err := os.OpenRoot(files.directory)
	if err != nil {
		t.Fatal(err)
	}

	defer func() {
		if err := root.Close(); err != nil {
			t.Error(err)
		}
	}()

	after, err := root.Stat("0001.txt")
	if err != nil {
		t.Fatal(err)
	}

	if !before.ModTime().Equal(after.ModTime()) || !f.CreationTime(before).Equal(f.CreationTime(after)) {
		t.Fatal("timestamps differ")
	}
}

func secondDrive(t *testing.T) string {
	t.Helper()

	other := os.Getenv("RENAME_TEST_OTHER_DIR")
	if other == "" {
		t.Skip("RENAME_TEST_OTHER_DIR is required for a real second drive")
	}

	destination, err := os.MkdirTemp(other, "rename-")
	if err != nil {
		t.Fatal(err)
	}

	parent, err := os.OpenRoot(other)
	if err != nil {
		t.Fatal(err)
	}

	t.Cleanup(func() {
		if err := parent.RemoveAll(filepath.Base(destination)); err != nil {
			t.Error(err)
		}

		if err := parent.Close(); err != nil {
			t.Error(err)
		}
	})

	return destination
}

func executeMove(t *testing.T, request r.Request) {
	t.Helper()

	plan := r.Preview(request)
	if plan.Issue != "" || len(plan.Items) != len(request.Paths) || plan.Items[0].Issue != "" {
		t.Fatalf("%+v", plan)
	}

	result := request.Execute(nil)
	if result.Issue != "" || result.Items[0].Status != r.StatusDone {
		t.Fatalf("%+v", result)
	}
}
