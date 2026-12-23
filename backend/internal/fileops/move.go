package fileops

import (
	"bytes"
	"crypto/sha256"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
)

type MoveOutcome struct {
	DestinationCreated bool
}

func Move(source, destination string) (MoveOutcome, error) {
	err := RenameNoReplace(source, destination)

	switch {
	case err == nil:
		return MoveOutcome{DestinationCreated: true}, nil
	case IsCrossDevice(err):
		return CopyAndRemove(source, destination)
	default:
		return MoveOutcome{}, err
	}
}

func CopyAndRemove(source, destination string) (MoveOutcome, error) {
	input, err := OpenForCopy(source)
	if err != nil {
		return MoveOutcome{}, err
	}

	defer func() { _ = input.Close() }()

	output, err := os.CreateTemp(filepath.Dir(destination), ".rename-writing-")
	if err != nil {
		return MoveOutcome{}, err
	}

	defer func() { _ = os.Remove(output.Name()) }()
	defer func() { _ = output.Close() }()

	if err := prepareAndClose(input, output); err != nil {
		return MoveOutcome{}, err
	}

	if err := RenameNoReplace(output.Name(), destination); err != nil {
		return MoveOutcome{}, err
	}

	outcome := MoveOutcome{DestinationCreated: true}
	if err := os.Remove(source); err != nil {
		return outcome, fmt.Errorf("出力先への書き込みは完了しましたが元ファイルを削除できません: %w", err)
	}

	return outcome, nil
}

func PrepareCopy(input, output *os.File) error {
	before, err := input.Stat()
	if err != nil {
		return err
	}

	if err := CopyVerified(Copy{Input: input, Output: output, Size: before.Size()}); err != nil {
		return err
	}

	if err := VerifySource(input.Name(), before); err != nil {
		return err
	}

	return PreserveTimes(output, before)
}

var errVerification = errors.New("内容の検証に失敗したため元ファイルを保持しました")

type Copy struct {
	Input, Output *os.File
	Size          int64
}

func CopyVerified(files Copy) error {
	input, output, size := files.Input, files.Output, files.Size
	originalHash := sha256.New()

	written, err := io.Copy(io.MultiWriter(output, originalHash), input)
	if err != nil {
		return err
	}

	if err := output.Sync(); err != nil {
		return err
	}

	if _, err := output.Seek(0, io.SeekStart); err != nil {
		return err
	}

	writtenHash := sha256.New()
	if _, err := io.Copy(writtenHash, output); err != nil {
		return err
	}

	contentMatches := bytes.Equal(originalHash.Sum(nil), writtenHash.Sum(nil))

	if written != size || !contentMatches {
		return errVerification
	}

	return nil
}

func VerifySource(source string, before os.FileInfo) error {
	after, err := os.Stat(source)
	if err != nil {
		return err
	}

	sameFile := os.SameFile(before, after)
	unchanged := before.Size() == after.Size() && before.ModTime().Equal(after.ModTime())

	if !sameFile || !unchanged {
		return errVerification
	}

	return nil
}

func prepareAndClose(input, output *os.File) error {
	if err := PrepareCopy(input, output); err != nil {
		return err
	}

	if err := output.Close(); err != nil {
		return err
	}

	if err := input.Close(); err != nil {
		return err
	}

	return nil
}
